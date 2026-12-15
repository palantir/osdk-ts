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

import type {
  ObjectOrInterfaceDefinition,
  ObjectTypeDefinition,
  PrimaryKeyType,
} from "@osdk/api";
import { useOsdkMetadata } from "@osdk/react";
import { useObjectEditHistory } from "@osdk/react/experimental/object-edit-history";
import React, { useMemo } from "react";

import { BaseObjectEditHistory } from "./BaseObjectEditHistory.js";
import { FoundryUserName } from "./components/FoundryUserName.js";
import type {
  EditHistoryActor,
  ObjectEditHistoryProps,
} from "./ObjectEditHistoryApi.js";
import {
  toObjectEditEvents,
  toObjectTypeIcon,
} from "./utils/toObjectEditEvents.js";

const DEFAULT_PAGE_SIZE = 20;

function renderFoundryUserName(actor: EditHistoryActor): React.ReactNode {
  return <FoundryUserName userId={actor.id} />;
}

/**
 * Loads and shows the action edits made to one object, newest first.
 */
export function ObjectEditHistory<Q extends ObjectOrInterfaceDefinition>({
  object,
  pageSize = DEFAULT_PAGE_SIZE,
  renderActor = renderFoundryUserName,
  renderPropertyValue,
  className,
}: ObjectEditHistoryProps<Q>): React.ReactElement {
  // Edits are recorded against the concrete object type, which is also
  // right when the object was loaded through an interface.
  const objectTypeApiName = object.$objectType;
  const objectType = useMemo(
    (): ObjectTypeDefinition => ({
      type: "object",
      apiName: objectTypeApiName,
    }),
    [objectTypeApiName],
  );
  const primaryKey = object.$primaryKey as PrimaryKeyType<ObjectTypeDefinition>;

  const { metadata } = useOsdkMetadata(objectType);
  const history = useObjectEditHistory(objectType, primaryKey, { pageSize });

  const events = useMemo(
    () => toObjectEditEvents(history.edits, metadata?.properties),
    [history.edits, metadata?.properties],
  );
  const objectTypeIcon = useMemo(
    () => toObjectTypeIcon(metadata?.icon),
    [metadata?.icon],
  );

  return (
    <BaseObjectEditHistory
      events={events}
      objectDisplayName={object.$title ?? String(object.$primaryKey)}
      objectTypeDisplayName={metadata?.displayName}
      objectTypeIcon={objectTypeIcon}
      isLoading={history.isLoading}
      error={history.error}
      onRetry={history.refetch}
      onRefresh={history.refetch}
      hasNextPage={history.hasNextPage}
      isFetchingNextPage={history.isFetchingNextPage}
      fetchNextPageError={history.fetchNextPageError}
      fetchNextPage={history.fetchNextPage}
      renderActor={renderActor}
      renderPropertyValue={renderPropertyValue}
      className={className}
    />
  );
}
