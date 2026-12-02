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

export function moveOptionFocus(
  container: HTMLElement,
  target: EventTarget,
  direction: 1 | -1,
): void {
  const options = Array.from(
    container.querySelectorAll<HTMLElement>(
      '[role="option"]:not([aria-disabled="true"])',
    ),
  );
  if (options.length === 0) {
    return;
  }
  const current =
    target instanceof Element
      ? target.closest<HTMLElement>('[role="option"]')
      : null;
  const index = current == null ? -1 : options.indexOf(current);
  const next =
    index < 0
      ? direction === 1
        ? 0
        : options.length - 1
      : (index + direction + options.length) % options.length;
  options[next]?.focus();
}
