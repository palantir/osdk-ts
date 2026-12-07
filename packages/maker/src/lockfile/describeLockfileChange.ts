/*
 * Copyright 2026 Palantir Technologies, Inc. All rights reserved.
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

import { isDeepStrictEqual } from "node:util";

import type { TypeClass } from "../api/common/TypeClass.js";
import {
  describeFinalization,
  describeInstruction,
  describeSuggestedTransition,
} from "../api/interface/describeInterfaceSchemaMigrationInstruction.js";
import type { PrimaryKeyConstraint } from "../api/interface/InterfacePropertyType.js";
import type { InterfaceSchemaMigrationInstruction } from "../api/interface/InterfaceSchemaMigrations.js";
import { describePropertyType } from "../api/properties/normalizePropertyType.js";
import type { Nullability } from "../api/properties/Nullability.js";
import type {
  LockedInstruction,
  LockedValueType,
  PropertyDeclaration,
} from "./OntologySchemaLockfile.js";
import { authoredKeyOf } from "./OntologySchemaLockfile.js";
import type {
  LockfileBreakingChange,
  LockfileWarning,
  TargetState,
} from "./validateOntologySchemaLockfile.js";

/** Renders a breaking change as the report an author reads. */
export function describeBreakingChange(
  breakingChange: LockfileBreakingChange,
): string {
  const where = `Interface ${breakingChange.interfaceApiName}`;
  switch (breakingChange.code) {
    case "ambiguousDisappearance": {
      if (breakingChange.targets.length === 0) {
        return (
          `${where}: schema migration "${breakingChange.transitionId}" is no longer declared, but ` +
          `it targets nothing in the interface's schema, so its disappearance cannot be read as either a ` +
          `finalization or a deletion. Restore it, or remove it from the lockfile by hand once ` +
          `the last published release no longer declares it.`
        );
      }

      const targets = breakingChange.targets
        .map((target) => `"${authoredKeyOf(target.apiName)}"`)
        .join(", ");
      return (
        `${where}: schema migration "${breakingChange.transitionId}" is no longer declared, but ` +
        `the resulting schema is neither a finalization nor a deletion of it. ` +
        `${describeTargetDrift(breakingChange.targets)}\n` +
        `  To finalize it, ${describeFinalizations(breakingChange.instructions)}.\n` +
        `  To delete it, leave ${targets} exactly as the lockfile records it.`
      );
    }

    case "instructionsChanged":
      return (
        `${where}: schema migration "${breakingChange.transitionId}" changed its instructions from ` +
        `${describeInstructions(breakingChange.previousInstructions)} to ` +
        `${describeInstructions(breakingChange.nextInstructions)}. An in-flight migration's instructions ` +
        `may not be changed, since stacks may already be part-way through it. Delete this transition and ` +
        `declare a new one with a different id instead.`
      );

    case "actionTypeConstraintBecameRequired": {
      const constraint = authoredKeyOf(
        breakingChange.actionTypeConstraintApiName,
      );
      return (
        `${where}: action type constraint "${constraint}" became required without a schema ` +
        `migration. If there's any implementing object types of this interface that do not ` +
        `implement it already, the interface type will be blocked from upgrading. ` +
        `Keep it declared \`requireImplementation: false\` and phase it in instead ` +
        `through a migration like:\n` +
        `  ${describeSuggestedTransition({ type: "addRequiredActionTypeConstraint", actionTypeConstraint: constraint })}`
      );
    }

    case "requiredActionTypeConstraintAdded": {
      const constraint = authoredKeyOf(
        breakingChange.actionTypeConstraintApiName,
      );
      return (
        `${where}: action type constraint "${constraint}" was added as required. Existing ` +
        `implementing object types do not implement it yet, so this is a breaking change. ` +
        `Declare it \`requireImplementation: false\` and phase it in instead through a ` +
        `migration like:\n` +
        `  ${describeSuggestedTransition({ type: "addRequiredActionTypeConstraint", actionTypeConstraint: constraint })}`
      );
    }

    case "linkTypeConstraintBecameRequired": {
      const linkTypeConstraint = authoredKeyOf(
        breakingChange.linkTypeConstraintApiName,
      );
      return (
        `${where}: link type constraint "${linkTypeConstraint}" became required without a schema ` +
        `migration. If there's any implementing object types of this interface that do not ` +
        `implement it already, the interface type will be blocked from upgrading. ` +
        `Keep it declared \`required: false\` and phase it in instead through a migration like:\n` +
        `  ${describeSuggestedTransition({ type: "addRequiredLinkTypeConstraint", linkTypeConstraint })}`
      );
    }

    case "requiredLinkTypeConstraintAdded": {
      const linkTypeConstraint = authoredKeyOf(
        breakingChange.linkTypeConstraintApiName,
      );
      return (
        `${where}: link type constraint "${linkTypeConstraint}" was added as required (link type ` +
        `constraints are \`required: true\` unless declared otherwise). Existing implementing ` +
        `object types do not implement it yet, so this is a breaking change. Declare it ` +
        `\`required: false\` and phase it in instead through a migration like:\n` +
        `  ${describeSuggestedTransition({ type: "addRequiredLinkTypeConstraint", linkTypeConstraint })}`
      );
    }

    case "parameterBecameRequired": {
      const constraint = authoredKeyOf(
        breakingChange.actionTypeConstraintApiName,
      );
      return (
        `${where}: parameter "${breakingChange.parameterApiName}" of action type constraint ` +
        `"${constraint}" became required. Object types whose implementing action does not map it ` +
        `already are blocked from upgrading, and no currently-supported interface schema ` +
        `migration can phase that in. Declare it \`requireImplementation: false\` again.`
      );
    }

    case "requiredParameterAdded": {
      const constraint = authoredKeyOf(
        breakingChange.actionTypeConstraintApiName,
      );
      return (
        `${where}: parameter "${breakingChange.parameterApiName}" was added to action type constraint ` +
        `"${constraint}" as required. Existing implementing actions do not map it yet, so object ` +
        `types implementing "${constraint}" are blocked from upgrading, and no currently-supported ` +
        `interface schema migration can phase that in. Declare it ` +
        `\`requireImplementation: false\` instead.`
      );
    }

    case "parameterBecameRequiredOnConcreteAction": {
      const constraint = authoredKeyOf(
        breakingChange.actionTypeConstraintApiName,
      );
      return (
        `${where}: parameter "${breakingChange.parameterApiName}" of action type constraint ` +
        `"${constraint}" must now be required on the implementing action. Object types whose ` +
        `implementing action maps it to an optional parameter are blocked from upgrading, and no ` +
        `currently-supported interface schema migration can phase that in. Declare it ` +
        `\`isRequiredParameterOnConcreteAction: false\` again.`
      );
    }

    case "interfaceExtensionAdded": {
      const extended = breakingChange.extendedInterfaceApiName;
      return (
        `${where}: now extends "${extended}". Implementing object types have to satisfy every ` +
        `property "${extended}" contributes, so those that do not yet are blocked from upgrading, ` +
        `and no currently-supported interface schema migration can phase that in. Stop extending ` +
        `"${extended}".`
      );
    }

    case "propertyRemoved": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      return (
        `${where}: property "${property}" was removed. Removing a property from an ` +
        `interface is a breaking change, and no currently-supported interface schema migration can ` +
        `phase it in. Restore "${property}" to the interface.`
      );
    }

    case "propertyDeclarationChanged": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      return (
        `${where}: property "${property}" moved from ` +
        `${describeDeclaration(breakingChange.previousDeclaration)} to ` +
        `${describeDeclaration(breakingChange.nextDeclaration)}. The two are different bindings even ` +
        `when they resolve to the same type, so implementing object types would have to remap ` +
        `the property, and no currently-supported interface schema migration can phase that in. ` +
        `Declare "${property}" ${describeDeclaration(breakingChange.previousDeclaration)} again.`
      );
    }

    case "propertyNamespaceChanged": {
      const property = authoredKeyOf(breakingChange.previousPropertyApiName);
      return (
        `${where}: property "${property}" is now backed by shared property type ` +
        `"${breakingChange.nextPropertyApiName}" rather than "${breakingChange.previousPropertyApiName}". A property is ` +
        `identified by the shared property type behind it, so this removes ` +
        `"${breakingChange.previousPropertyApiName}" from the interface rather than renaming it, and ` +
        `implementing object types would have to take up "${breakingChange.nextPropertyApiName}" in its place. ` +
        `No currently-supported interface schema migration can phase that in. Back "${property}" ` +
        `with "${breakingChange.previousPropertyApiName}" again.`
      );
    }

    case "propertyTypeChanged": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      return (
        `${where}: property "${property}" changed type from ` +
        `${describePropertyType(breakingChange.previousType)} to ${describePropertyType(breakingChange.nextType)}. Changing a ` +
        `property's type is a breaking change, and no currently-supported interface schema ` +
        `migration can phase it in. Restore "${property}" to ` +
        `${describePropertyType(breakingChange.previousType)}; to publish the new type, declare it as a new ` +
        `property under a different api name.`
      );
    }

    case "propertyTypeClassesChanged": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      return (
        `${where}: property "${property}" changed type classes from ` +
        `${describeTypeClasses(breakingChange.previousTypeClasses)} to ` +
        `${describeTypeClasses(breakingChange.nextTypeClasses)}. Type classes drive render hints like ` +
        `sorting and filtering, so changing them breaks applications relying on those hints, and ` +
        `blocks upgrades for implementing object types that lack the new ones. No ` +
        `currently-supported interface schema migration can phase this in. Restore "${property}" ` +
        `to ${describeTypeClasses(breakingChange.previousTypeClasses)}.`
      );
    }

    case "primaryKeyConstraintChanged": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      return (
        `${where}: property "${property}" changed its primary key constraint from ` +
        `${describeConstraint(breakingChange.previousConstraint)} to ` +
        `${describeConstraint(breakingChange.nextConstraint)}. Implementing object types that satisfy ` +
        `the old constraint need not satisfy the new one, so this blocks their upgrade, and no ` +
        `currently-supported interface schema migration can phase it in. Restore ` +
        `"${property}" to ${describeConstraint(breakingChange.previousConstraint)}.`
      );
    }

    case "nullabilityTightened": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      return (
        `${where}: property "${property}" tightened its nullability from ` +
        `${describeNullability(breakingChange.previousNullability)} to ` +
        `${describeNullability(breakingChange.nextNullability)}. Implementing object types whose data ` +
        `does not already satisfy that are blocked from upgrading, and no currently-supported ` +
        `interface schema migration can phase it in. Restore "${property}" to ` +
        `${describeNullability(breakingChange.previousNullability)}.`
      );
    }

    case "valueTypeChanged": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      const previous = breakingChange.previousValueType;
      return (
        `${where}: property "${property}" changed its value type from ` +
        `${previous === undefined ? "none" : describeValueType(previous)} to ` +
        `${describeValueType(breakingChange.nextValueType)}. A value type carries constraints that ` +
        `implementing object types' data has to satisfy, and no currently-supported interface ` +
        `schema migration can phase that in. ` +
        (previous === undefined
          ? `Drop the reference from "${property}".`
          : `Restore "${property}" to ${describeValueType(previous)}.`)
      );
    }

    case "propertyBecameRequired": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      return (
        `${where}: property "${property}" became required without a schema migration. ` +
        `Keep it declared \`required: false\` and phase it in instead through a migration like:\n` +
        `  ${describeSuggestedTransition({ type: "addRequiredProperty", property })}`
      );
    }

    case "requiredPropertyAdded": {
      const property = authoredKeyOf(breakingChange.propertyApiName);
      return (
        `${where}: property "${property}" was added as required. Existing implementing ` +
        `object types do not provide it yet, so this is a breaking change. Declare it ` +
        `\`required: false\` and phase it in instead through a migration like:\n` +
        `  ${describeSuggestedTransition({ type: "addRequiredProperty", property })}`
      );
    }
  }
}

/** Renders a warning as the note an author reads alongside the breaking-change report. */
export function describeWarning(warning: LockfileWarning): string {
  switch (warning.code) {
    case "optedOut":
      return (
        `Interface ${warning.interfaceApiName} no longer declares \`schemaMigrations\`. Its ` +
        `in-flight migrations are still resolved for this release, but from the next release on ` +
        `maker will stop checking the interface for breaking schema changes, and a break will ` +
        `only surface when the ontology is installed. Restore the \`schemaMigrations\` block to ` +
        `keep the interface checked.`
      );

    case "requirementRelaxed": {
      const property = authoredKeyOf(warning.propertyApiName);
      return (
        `Interface ${warning.interfaceApiName}: property "${property}" is no longer required. ` +
        `Implementing object types need not provide it from this release on, so clients that ` +
        `expect it to always be present will start seeing it absent. Nothing to do if that was ` +
        `intended; declare it \`required: true\` again if it was not.`
      );
    }

    case "primaryKeyConstraintRelaxed": {
      const property = authoredKeyOf(warning.propertyApiName);
      return (
        `Interface ${warning.interfaceApiName}: property "${property}" no longer constrains ` +
        `primary key mapping, having been ` +
        `${describeConstraint(warning.previousConstraint)}. Implementing object types are free ` +
        `to map it either way from this release on. Nothing to do if that was intended; declare ` +
        `the constraint again if it was not.`
      );
    }

    case "nullabilityRelaxed": {
      const property = authoredKeyOf(warning.propertyApiName);
      return (
        `Interface ${warning.interfaceApiName}: property "${property}" relaxed its nullability ` +
        `from ${describeNullability(warning.previousNullability)} to ` +
        `${describeNullability(warning.nextNullability)}. Implementing object types may supply ` +
        `values it previously rejected, so clients that relied on the old guarantee will start ` +
        `seeing them. Nothing to do if that was intended; declare the constraint again if it ` +
        `was not.`
      );
    }

    case "valueTypeRemoved": {
      const property = authoredKeyOf(warning.propertyApiName);
      return (
        `Interface ${warning.interfaceApiName}: property "${property}" no longer references ` +
        `value type ${describeValueType(warning.previousValueType)}. Implementing object types ` +
        `are no longer held to that value type's constraints, so clients that relied on them ` +
        `will start seeing values it rejected. Nothing to do if that was intended; reference it ` +
        `again if it was not.`
      );
    }

    case "interfaceExtensionRemoved": {
      const extended = warning.extendedInterfaceApiName;
      return (
        `Interface ${warning.interfaceApiName} no longer extends "${extended}". Every property ` +
        `"${extended}" contributed is dropped from the published schema, so clients reading them ` +
        `will stop seeing them, and object types that implemented "${extended}" only by ` +
        `inheritance no longer do. Nothing to do if that was intended; extend "${extended}" ` +
        `again if it was not.`
      );
    }

    case "actionTypeConstraintRequirementRelaxed": {
      const constraint = authoredKeyOf(warning.actionTypeConstraintApiName);
      return (
        `Interface ${warning.interfaceApiName}: action type constraint "${constraint}" no ` +
        `longer requires implementation. Implementing object types need not implement it from ` +
        `this release on, so clients that expect it to always be available will start finding ` +
        `it missing. Nothing to do if that was intended; declare it ` +
        `\`requireImplementation: true\` again if it was not.`
      );
    }

    case "actionTypeConstraintRemoved": {
      const constraint = authoredKeyOf(warning.actionTypeConstraintApiName);
      return (
        `Interface ${warning.interfaceApiName}: action type constraint "${constraint}" was ` +
        `removed. Clients that apply actions through it will stop finding it. Nothing to do if ` +
        `that was intended; restore it if it was not.`
      );
    }

    case "linkTypeConstraintRequirementRelaxed": {
      const linkTypeConstraint = authoredKeyOf(
        warning.linkTypeConstraintApiName,
      );
      return (
        `Interface ${warning.interfaceApiName}: link type constraint "${linkTypeConstraint}" is no ` +
        `longer required. Implementing object types need not implement it from this release on, ` +
        `so clients that expect it to always be available will start finding it missing. Nothing ` +
        `to do if that was intended; declare it \`required: true\` again if it was not.`
      );
    }

    case "linkTypeConstraintRemoved": {
      const linkTypeConstraint = authoredKeyOf(
        warning.linkTypeConstraintApiName,
      );
      return (
        `Interface ${warning.interfaceApiName}: link type constraint "${linkTypeConstraint}" was ` +
        `removed. Clients that traverse links through it will stop finding it. Nothing to do if ` +
        `that was intended; restore it if it was not.`
      );
    }

    case "parameterRequirementRelaxed": {
      const constraint = authoredKeyOf(warning.actionTypeConstraintApiName);
      return (
        `Interface ${warning.interfaceApiName}: parameter "${warning.parameterApiName}" of action type ` +
        `constraint "${constraint}" no longer requires implementation. Implementing actions need ` +
        `not map it from this release on, so a value clients pass for it may not reach the action. ` +
        `Nothing to do if that was intended; declare it \`requireImplementation: true\` again if ` +
        `it was not.`
      );
    }

    case "parameterNoLongerRequiredOnConcreteAction": {
      const constraint = authoredKeyOf(warning.actionTypeConstraintApiName);
      return (
        `Interface ${warning.interfaceApiName}: parameter "${warning.parameterApiName}" of action type ` +
        `constraint "${constraint}" no longer has to be required on the implementing action. ` +
        `Implementing actions may declare it optional from this release on, so clients that ` +
        `expect it to always be validated as present will start finding it missing. Nothing to do ` +
        `if that was intended; declare it \`isRequiredParameterOnConcreteAction: true\` again if ` +
        `it was not.`
      );
    }
  }
}

/**
 * The instruction as the author would have written it, for prose.
 */
function toAuthoredInstruction(
  instruction: LockedInstruction,
): InterfaceSchemaMigrationInstruction {
  switch (instruction.type) {
    case "addRequiredProperty":
      return {
        type: "addRequiredProperty",
        property: authoredKeyOf(instruction.property),
      };
    case "addRequiredActionTypeConstraint":
      return {
        type: "addRequiredActionTypeConstraint",
        actionTypeConstraint: authoredKeyOf(instruction.actionTypeConstraint),
      };
    case "addRequiredLinkTypeConstraint":
      return {
        type: "addRequiredLinkTypeConstraint",
        linkTypeConstraint: authoredKeyOf(instruction.linkTypeConstraint),
      };
    case "replace": {
      const { replacement } = instruction;
      return {
        type: "replace",
        replacement: {
          ...replacement,
          propertyMappings: replacement.propertyMappings ?? {},
        },
      };
    }
    default: {
      const unhandled: never = instruction;
      throw new Error(
        `Unknown schema migration instruction type: ${
          (unhandled as LockedInstruction).type
        }`,
      );
    }
  }
}

function describeValueType(valueType: LockedValueType): string {
  return valueType.packageNamespace === ""
    ? valueType.apiName
    : `${valueType.packageNamespace}/${valueType.apiName}`;
}

/** What a nullability forbids, as a noun phrase. */
function describeNullability(nullability: Nullability): string {
  const forbidden = [
    nullability.noNulls && "no nulls",
    nullability.noEmptyCollections && "no empty collections",
  ].filter((clause): clause is string => clause !== false);
  return forbidden.length === 0 ? "unconstrained" : forbidden.join(", ");
}

/** A primary key constraint, as it reads mid-sentence. */
function describeConstraint(constraint: PrimaryKeyConstraint): string {
  switch (constraint) {
    case "MUST_BE_PK":
      return "`MUST_BE_PK`";
    case "CANNOT_BE_PK":
      return "`CANNOT_BE_PK`";
    case "NO_RESTRICTION":
      return "unconstrained";
  }
}

/** Where a property is declared, as it reads mid-sentence in a report. */
function describeDeclaration(declaration: PropertyDeclaration): string {
  switch (declaration) {
    case "interface":
      return "defined on the interface";
    case "sharedPropertyType":
      return "backed by a shared property type";
  }
}

function describeTypeClasses(typeClasses: readonly TypeClass[]): string {
  if (typeClasses.length === 0) {
    return "none";
  }

  return typeClasses.map(({ kind, name }) => `${kind}/${name}`).join(", ");
}

/** A transition's instructions, named as the author wrote them. */
function describeInstructions(
  instructions: readonly LockedInstruction[],
): string {
  return `[${instructions
    .map((instruction) =>
      describeInstruction(toAuthoredInstruction(instruction)),
    )
    .join(", ")}]`;
}

/** Explains what actually happened to a transition's targets, for the error message. */
function describeTargetDrift(targets: readonly TargetState[]): string {
  const descriptions = targets.map((target) => {
    const authoredName = authoredKeyOf(target.apiName);
    switch (target.kind) {
      case "property": {
        const { previous, next } = target;
        if (next === undefined) {
          return `"${authoredName}" was removed from the interface`;
        }

        if (
          previous !== undefined &&
          !isDeepStrictEqual(previous.type, next.type)
        ) {
          return (
            `"${authoredName}" changed type from ${describePropertyType(previous.type)} to ` +
            describePropertyType(next.type)
          );
        }

        return `"${authoredName}" is \`required: ${next.required}\``;
      }

      case "actionTypeConstraint":
        return target.next === undefined
          ? `action type constraint "${authoredName}" was removed from the interface`
          : `"${authoredName}" is \`requireImplementation: ${target.next.requireImplementation}\``;

      case "linkTypeConstraint":
        return target.next === undefined
          ? `link type constraint "${authoredName}" was removed from the interface`
          : `"${authoredName}" is \`required: ${target.next.required}\``;

      default: {
        const unhandled: never = target;
        throw new Error(`Unknown target: ${JSON.stringify(unhandled)}`);
      }
    }
  });
  return `Instead, ${descriptions.join(", ")}.`;
}

/** Everything the author would do to have the transition be finalized instead. */
function describeFinalizations(
  instructions: readonly LockedInstruction[],
): string {
  return instructions
    .flatMap(
      (instruction) =>
        describeFinalization(toAuthoredInstruction(instruction)) ?? [],
    )
    .join(", and ");
}
