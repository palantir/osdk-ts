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

import { useFoundryUser } from "@osdk/react/platform-apis";
import React from "react";

interface FoundryUserNameProps {
  userId: string;
}

/**
 * The Foundry user's full name, or their username. Shows the user ID while
 * the user loads or when they can't be looked up.
 */
export const FoundryUserName: React.NamedExoticComponent<FoundryUserNameProps> =
  React.memo(function FoundryUserNameFn({
    userId,
  }: FoundryUserNameProps): React.ReactElement {
    const { user } = useFoundryUser(userId);

    const fullName = [user?.givenName, user?.familyName]
      .filter((part) => part != null && part.length > 0)
      .join(" ");

    return <>{fullName.length > 0 ? fullName : (user?.username ?? userId)}</>;
  });
