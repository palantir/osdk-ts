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

import type { ActionEditResponse } from "@osdk/api";
import type { DataValue } from "@osdk/foundry.ontologies";

/**
 * Thrown when an action was applied but the value it returned couldn't be read
 * as the action's declared return type. The action's edits were still applied,
 * so retrying it will apply them again.
 */
export class ActionReturnValueError extends Error {
  constructor(
    public actionApiName: string,
    /** The return value exactly as the server sent it. */
    public returnValue: DataValue | undefined,
    /** The action's edits, present only when `$returnEdits` was set. */
    public edits: ActionEditResponse | undefined,
    options?: { cause?: unknown },
  ) {
    super(
      `The action was applied, but its return value couldn't be read as the declared return type. Action: ${actionApiName}`,
      options,
    );
    this.name = "ActionReturnValueError";
  }
}
