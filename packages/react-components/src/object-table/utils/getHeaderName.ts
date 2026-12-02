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

import type { Column, Header } from "@tanstack/react-table";

export function getHeaderName<TData>(
  column: Column<TData, unknown>,
  allHeaders: Header<TData, unknown>[],
): string {
  const { id, columnDef } = column;
  const header = allHeaders.find((candidate) => candidate.id === id);
  const headerDef = columnDef.header;

  if (headerDef) {
    if (typeof headerDef === "string") {
      return headerDef;
    }
    if (header) {
      const displayedHeader = headerDef(header.getContext());
      if (typeof displayedHeader === "string") {
        return displayedHeader;
      }
    }
  }
  return columnDef.meta?.columnName ?? id;
}
