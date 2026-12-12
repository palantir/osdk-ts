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

import {
  defineInterface,
  defineInterfaceActionTypeConstraint,
  defineInterfaceLinkConstraint,
  type InterfaceSchemaMigrationInstruction,
  type InterfaceType,
} from "@osdk/maker";

/**
 * An interface type schema migration that makes an optional constraint on `Person` required.
 * Each one runs through the same lockfile lifecycle in `lockfile.test.ts`.
 *
 * Lives outside `lockfile.test.ts` because the ontology inputs that test generates import it.
 */
export interface SchemaMigrationCase {
  transitionId: string;
  /** Declared in the ontology and recorded verbatim in the lockfile. */
  instruction: InterfaceSchemaMigrationInstruction;
  declareConstraint: (person: InterfaceType, required: boolean) => void;
  /** The constraint's entry in `Person`'s locked schema. */
  lockedSchema: (required: boolean) => Record<string, unknown>;
}

export type SchemaMigrationCaseName =
  | "addRequiredActionTypeConstraint"
  | "addRequiredLinkTypeConstraint";

export const SCHEMA_MIGRATION_CASES: Record<
  SchemaMigrationCaseName,
  SchemaMigrationCase
> = {
  addRequiredActionTypeConstraint: {
    transitionId: "requireSendEmail",
    instruction: {
      type: "addRequiredActionTypeConstraint",
      actionTypeConstraint: "sendEmail",
    },
    declareConstraint: (person, required) => {
      defineInterfaceActionTypeConstraint({
        interfaceType: person,
        apiName: "sendEmail",
        displayName: "Send email",
        description: "Sends the person an email",
        requireImplementation: required,
        parameters: [],
      });
    },
    lockedSchema: (required) => ({
      actionTypeConstraints: {
        sendEmail: { requireImplementation: required },
      },
    }),
  },
  addRequiredLinkTypeConstraint: {
    transitionId: "requireManager",
    instruction: {
      type: "addRequiredLinkTypeConstraint",
      linkTypeConstraint: "manager",
    },
    declareConstraint: (person, required) => {
      defineInterfaceLinkConstraint({
        apiName: "manager",
        from: person,
        toOne: person,
        required,
      });
    },
    lockedSchema: (required) => ({
      linkTypeConstraints: { manager: { required } },
    }),
  },
};

/**
 * - `optional`: the constraint is optional and no migration is declared.
 * - `inFlight`: the constraint is still optional while a migration requires it.
 * - `finalized`: the constraint is required and the migration is gone.
 */
export type SchemaMigrationStage = "optional" | "inFlight" | "finalized";

export const GRACE_PERIOD = { type: "afterInstall", days: 30 } as const;

/** Declares `Person` with the case's constraint as it stands at the given stage. */
export function declarePerson(
  name: SchemaMigrationCaseName,
  stage: SchemaMigrationStage,
): void {
  const migration = SCHEMA_MIGRATION_CASES[name];
  const person = defineInterface({
    apiName: "Person",
    displayName: "Person",
    properties: { firstName: { type: "string" } },
    schemaMigrations: {
      transitions:
        stage === "inFlight"
          ? [
              {
                id: migration.transitionId,
                title: migration.transitionId,
                gracePeriod: GRACE_PERIOD,
                instructions: [migration.instruction],
              },
            ]
          : [],
    },
  });
  migration.declareConstraint(person, stage === "finalized");
}
