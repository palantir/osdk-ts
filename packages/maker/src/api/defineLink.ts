/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import type { LinkTypeMetadata } from "@osdk/client.unstable";

import { isValidApiName } from "../util/ApiNameValidator.js";
import { createValidationIssueCollector } from "../validation.js";
import { cloneDefinition } from "./cloneDefinition.js";
import { asEntityStableId } from "./common/OntologyEntityBase.js";
import { OntologyEntityTypeEnum } from "./common/OntologyEntityTypeEnum.js";
import {
  convertToPluralDisplayName,
  uppercaseFirstLetter,
} from "./defineObject.js";
import {
  cleanAndValidateLinkTypeId,
  ontologyDefinition,
  updateOntology,
} from "./defineOntology.js";
import type {
  IntermediaryObjectLinkReference,
  IntermediaryObjectLinkReferenceUserDefinition,
  LinkType,
  LinkTypeDefinition,
  LinkTypeMetadataUserDefinition,
  ManyToManyObjectLinkReference,
  ManyToManyObjectLinkReferenceUserDefinition,
  OneToManyObjectLinkReference,
  OneToManyObjectLinkReferenceUserDefinition,
} from "./links/LinkType.js";
import { validateDisplayMetadataLengths } from "./validateMetadataLengths.js";

export function defineLink(linkDefinitionInput: LinkTypeDefinition): LinkType {
  const collector = createValidationIssueCollector();
  const linkDefinition = cloneDefinition(linkDefinitionInput);
  const linkId = asEntityStableId(
    cleanAndValidateLinkTypeId(linkDefinition.id ?? linkDefinition.apiName),
  );
  collector.check(
    ontologyDefinition[OntologyEntityTypeEnum.LINK_TYPE][
      linkDefinition.apiName
    ] === undefined,
    {
      code: "duplicate_definition",
      message: `Link type with apiName ${linkDefinition.apiName} is already defined`,
      path: ["apiName"],
    },
  );
  collector.check(
    !Object.values(ontologyDefinition[OntologyEntityTypeEnum.LINK_TYPE]).some(
      (existing) =>
        existing.apiName !== linkDefinition.apiName && existing.id === linkId,
    ),
    {
      code: "duplicate_definition",
      message: `Link type with id "${linkId}" is already defined`,
      path: ["id"],
    },
  );
  // Validation involving linked objects is deferred to convertLink.ts because
  // circular dependencies can reference objects that have not been defined yet.

  let fullLinkDefinition;
  if ("one" in linkDefinition) {
    fullLinkDefinition = {
      ...linkDefinition,
      one: convertUserOneToManyLinkDefinition(linkDefinition.one),
      toMany: convertUserOneToManyLinkDefinition(linkDefinition.toMany),
    };
  } else if ("intermediaryObjectType" in linkDefinition) {
    fullLinkDefinition = {
      ...linkDefinition,
      many: convertUserIntermediaryLinkDefinition(linkDefinition.many),
      toMany: convertUserIntermediaryLinkDefinition(linkDefinition.toMany),
    };
  } else {
    fullLinkDefinition = {
      ...linkDefinition,
      many: convertUserManyToManyLinkDefinition(linkDefinition.many),
      toMany: convertUserManyToManyLinkDefinition(linkDefinition.toMany),
    };
  }
  const linkType: LinkType = {
    cardinality:
      "one" in linkDefinition ? linkDefinition.cardinality : undefined,
    ...fullLinkDefinition,
    apiName: linkDefinition.apiName,
    id: linkId,
    __type: OntologyEntityTypeEnum.LINK_TYPE,
  };
  const sides =
    "one" in linkType
      ? { one: linkType.one, toMany: linkType.toMany }
      : { many: linkType.many, toMany: linkType.toMany };
  for (const [side, link] of Object.entries(sides)) {
    collector.check(isValidApiName(link.metadata.apiName), {
      code: "invalid_api_name",
      message: `Invalid API name for link: ${link.metadata.apiName}`,
      path: [side, "metadata", "apiName"],
    });
    validateDisplayMetadataLengths(
      link.metadata.displayMetadata,
      `Link type "${linkType.apiName}", ${side} "${link.metadata.apiName}"`,
      collector,
    );
  }
  collector.throwIfAnyIssues();
  updateOntology(linkType);
  return linkType;
}

function convertUserOneToManyLinkDefinition(
  oneToMany: OneToManyObjectLinkReferenceUserDefinition,
): OneToManyObjectLinkReference {
  return {
    ...oneToMany,
    metadata: convertLinkTypeMetadata(oneToMany.metadata),
  };
}

function convertUserManyToManyLinkDefinition(
  manyToMany: ManyToManyObjectLinkReferenceUserDefinition,
): ManyToManyObjectLinkReference {
  return {
    ...manyToMany,
    metadata: convertLinkTypeMetadata(manyToMany.metadata),
  };
}

function convertUserIntermediaryLinkDefinition(
  intermediary: IntermediaryObjectLinkReferenceUserDefinition,
): IntermediaryObjectLinkReference {
  return {
    ...intermediary,
    metadata: convertLinkTypeMetadata(intermediary.metadata),
  };
}

function convertLinkTypeMetadata(
  metadata: LinkTypeMetadataUserDefinition,
): LinkTypeMetadata {
  return {
    apiName: metadata.apiName,
    displayMetadata: {
      displayName:
        metadata.displayName ?? uppercaseFirstLetter(metadata.apiName),
      pluralDisplayName:
        metadata.pluralDisplayName ??
        convertToPluralDisplayName(metadata.apiName),
      visibility: metadata.visibility ?? "NORMAL",
      groupDisplayName: metadata.groupDisplayName ?? "",
    },
    typeClasses: metadata.typeClasses ?? [],
  };
}
