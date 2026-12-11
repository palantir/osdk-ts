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

interface Page<T> {
  data: readonly T[];
  nextPageToken?: string;
}

/**
 * Loads up to `numPages` pages one after another, starting at `pageToken`,
 * and returns them as one page. Stops early on the last page. If a page
 * fails, the error is thrown and the pages loaded before it are dropped.
 */
export async function fetchPages<T>(
  numPages: number,
  loadPage: (pageToken: string | undefined) => Promise<Page<T>>,
  pageToken: string | undefined,
): Promise<Page<T>> {
  const data: T[] = [];
  let nextPageToken = pageToken;
  for (let count = 0; count < numPages; count++) {
    const page = await loadPage(nextPageToken);
    data.push(...page.data);
    nextPageToken = page.nextPageToken;
    if (nextPageToken == null) {
      break;
    }
  }
  return { data, nextPageToken };
}
