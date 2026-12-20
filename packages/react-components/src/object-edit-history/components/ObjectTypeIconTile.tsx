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

import { Edit } from "@blueprintjs/icons";
import React, { useMemo } from "react";

import { BlueprintIcon } from "../../base-components/icon/BlueprintIcon.js";
import type { ObjectTypeIcon } from "../ObjectEditHistoryApi.js";

import styles from "./ObjectEditEventCard.module.css";

interface ObjectTypeIconTileProps {
  icon: ObjectTypeIcon | undefined;
}

/**
 * The object type's icon on a background tinted with its color, or a
 * generic edit icon when the type has none.
 */
export const ObjectTypeIconTile: React.NamedExoticComponent<ObjectTypeIconTileProps> =
  React.memo(function ObjectTypeIconTileFn({
    icon,
  }: ObjectTypeIconTileProps): React.ReactElement {
    // The object type's color is data, so it overrides the default token
    // per instance; the tile's tint and border derive from it in CSS.
    const style = useMemo(
      () =>
        icon?.color != null
          ? ({
              "--osdk-object-edit-history-object-type-color": icon.color,
            } as React.CSSProperties)
          : undefined,
      [icon?.color],
    );

    return (
      <span className={styles.iconContainer} style={style} aria-hidden={true}>
        {icon != null ? (
          <BlueprintIcon icon={{ name: icon.name }} size={16} />
        ) : (
          <Edit size={16} />
        )}
      </span>
    );
  });
