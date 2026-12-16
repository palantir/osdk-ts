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

// Generated from OmniAPI IR; do not edit.

import { z } from "zod/v4";

import * as core from "./core.js";
import * as filesystem from "./filesystem.js";

/**
 * If any job in the build is unsuccessful, immediately finish the
 * build by cancelling all other jobs.
 */
export type OrchestrationAbortOnFailureDefinition = boolean;

export const OrchestrationAbortOnFailureDefinitionSchema: z.ZodType<OrchestrationAbortOnFailureDefinition> =
  z.lazy(() => z.boolean());

export type OrchestrationActionDefinition = {
  target: OrchestrationBuildTargetDefinition;
  /**
   * The target branch the schedule should run on.
   */
  branchName?: core.CoreBranchNameLocator | undefined;
  fallbackBranches?: OrchestrationFallbackBranchesDefinition | undefined;
  forceBuild?: OrchestrationForceBuildDefinition | undefined;
  retryCount?: OrchestrationRetryCountDefinition | undefined;
  retryBackoffDuration?:
    | OrchestrationRetryBackoffDurationDefinition
    | undefined;
  abortOnFailure?: OrchestrationAbortOnFailureDefinition | undefined;
  notificationsEnabled?:
    | OrchestrationNotificationsEnabledDefinition
    | undefined;
};

export const OrchestrationActionDefinitionSchema: z.ZodType<OrchestrationActionDefinition> =
  z.lazy(() =>
    z.strictObject({
      target: z.lazy(() => OrchestrationBuildTargetDefinitionSchema),
      branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
      fallbackBranches: z
        .lazy(() => OrchestrationFallbackBranchesDefinitionSchema)
        .optional(),
      forceBuild: z
        .lazy(() => OrchestrationForceBuildDefinitionSchema)
        .optional(),
      retryCount: z
        .lazy(() => OrchestrationRetryCountDefinitionSchema)
        .optional(),
      retryBackoffDuration: z
        .lazy(() => OrchestrationRetryBackoffDurationDefinitionSchema)
        .optional(),
      abortOnFailure: z
        .lazy(() => OrchestrationAbortOnFailureDefinitionSchema)
        .optional(),
      notificationsEnabled: z
        .lazy(() => OrchestrationNotificationsEnabledDefinitionSchema)
        .optional(),
    }),
  );

/**
 * Trigger after all of the given triggers emit an event.
 */
export type OrchestrationAndTriggerDefinition = {
  triggers: Array<OrchestrationTriggerDefinition>;
};

export const OrchestrationAndTriggerDefinitionSchema: z.ZodType<OrchestrationAndTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({
      triggers: z.array(z.lazy(() => OrchestrationTriggerDefinitionSchema)),
    }),
  );

/**
 * The targets of the build.
 */
export type OrchestrationBuildTargetDefinition =
  | {
      type: "upstream";
      /**
       * The target datasets.
       */
      targets: Array<OrchestrationBuildableLocator>;
      /**
       * The datasets to ignore when calculating the final set of dataset to build.
       */
      ignored?: Array<OrchestrationBuildableLocator> | undefined;
    }
  | { type: "manual"; targets: Array<OrchestrationBuildableLocator> }
  | {
      type: "connecting";
      /**
       * The upstream input datasets (exclusive).
       */
      inputs: Array<OrchestrationBuildableLocator>;
      /**
       * The downstream target datasets (inclusive).
       */
      targets: Array<OrchestrationBuildableLocator>;
      /**
       * The datasets between the input datasets and target datasets to exclude.
       */
      ignored?: Array<OrchestrationBuildableLocator> | undefined;
    };

export const OrchestrationBuildTargetDefinitionSchema: z.ZodType<OrchestrationBuildTargetDefinition> =
  z.lazy(() =>
    z.discriminatedUnion("type", [
      z.strictObject({
        type: z.literal("upstream"),
        targets: z.array(z.lazy(() => OrchestrationBuildableLocatorSchema)),
        ignored: z
          .array(z.lazy(() => OrchestrationBuildableLocatorSchema))
          .optional(),
      }),
      z.strictObject({
        type: z.literal("manual"),
        targets: z.array(z.lazy(() => OrchestrationBuildableLocatorSchema)),
      }),
      z.strictObject({
        type: z.literal("connecting"),
        inputs: z.array(z.lazy(() => OrchestrationBuildableLocatorSchema)),
        targets: z.array(z.lazy(() => OrchestrationBuildableLocatorSchema)),
        ignored: z
          .array(z.lazy(() => OrchestrationBuildableLocatorSchema))
          .optional(),
      }),
    ]),
  );

/**
 * The Resource Identifier (RID) of a Resource that can be built. For example, this is a Dataset RID, Media Set
 * RID or Restricted View RID.
 */
export type OrchestrationBuildableLocator =
  | { type: "local"; id: string }
  | { type: "external"; id: OrchestrationBuildableRid }
  | { type: "placeholder"; id: string };

export const OrchestrationBuildableLocatorSchema: z.ZodType<OrchestrationBuildableLocator> =
  z.lazy(() =>
    z.discriminatedUnion("type", [
      z.strictObject({ type: z.literal("local"), id: z.string() }),
      z.strictObject({
        type: z.literal("external"),
        id: z.lazy(() => OrchestrationBuildableRidSchema),
      }),
      z.strictObject({ type: z.literal("placeholder"), id: z.string() }),
    ]),
  );

/**
 * The Resource Identifier (RID) of a Resource that can be built. For example, this is a Dataset RID, Media Set
 * RID or Restricted View RID.
 */
export type OrchestrationBuildableRid = string;

export const OrchestrationBuildableRidSchema: z.ZodType<OrchestrationBuildableRid> =
  z.lazy(() => z.string());

/**
 * All datasets between the input datasets (exclusive) and the
 * target datasets (inclusive) except for the datasets to ignore.
 */
export type OrchestrationConnectingTargetDefinition = {
  /**
   * The upstream input datasets (exclusive).
   */
  inputs: Array<OrchestrationBuildableLocator>;
  /**
   * The downstream target datasets (inclusive).
   */
  targets: Array<OrchestrationBuildableLocator>;
  /**
   * The datasets between the input datasets and target datasets to exclude.
   */
  ignored?: Array<OrchestrationBuildableLocator> | undefined;
};

export const OrchestrationConnectingTargetDefinitionSchema: z.ZodType<OrchestrationConnectingTargetDefinition> =
  z.lazy(() =>
    z.strictObject({
      inputs: z.array(z.lazy(() => OrchestrationBuildableLocatorSchema)),
      targets: z.array(z.lazy(() => OrchestrationBuildableLocatorSchema)),
      ignored: z
        .array(z.lazy(() => OrchestrationBuildableLocatorSchema))
        .optional(),
    }),
  );

/**
 * A standard CRON expression with minute, hour, day, month
 * and day of week.
 */
export type OrchestrationCronExpressionDefinition = string;

export const OrchestrationCronExpressionDefinitionSchema: z.ZodType<OrchestrationCronExpressionDefinition> =
  z.lazy(() => z.string());

/**
 * Trigger whenever a new transaction is committed to the
 * dataset on the target branch.
 */
export type OrchestrationDatasetUpdatedTriggerDefinition = {
  dataset: core.CoreDatasetLocator;
  branchName?: core.CoreBranchNameLocator | undefined;
};

export const OrchestrationDatasetUpdatedTriggerDefinitionSchema: z.ZodType<OrchestrationDatasetUpdatedTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({
      dataset: z.lazy(() => core.CoreDatasetLocatorSchema),
      branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
    }),
  );

export type OrchestrationExternalBuildableLocator = {
  id: OrchestrationBuildableRid;
};

export const OrchestrationExternalBuildableLocatorSchema: z.ZodType<OrchestrationExternalBuildableLocator> =
  z.lazy(() =>
    z.strictObject({ id: z.lazy(() => OrchestrationBuildableRidSchema) }),
  );

/**
 * The branches to retrieve JobSpecs from if no JobSpec is found on the
 * target branch.
 */
export type OrchestrationFallbackBranchesDefinition =
  Array<core.CoreBranchNameLocator>;

export const OrchestrationFallbackBranchesDefinitionSchema: z.ZodType<OrchestrationFallbackBranchesDefinition> =
  z.lazy(() => z.array(z.lazy(() => core.CoreBranchNameLocatorSchema)));

/**
 * Whether to ignore staleness information when running the build.
 */
export type OrchestrationForceBuildDefinition = boolean;

export const OrchestrationForceBuildDefinitionSchema: z.ZodType<OrchestrationForceBuildDefinition> =
  z.lazy(() => z.boolean());

/**
 * Trigger whenever a job succeeds on the dataset and on the target
 * branch.
 */
export type OrchestrationJobSucceededTriggerDefinition = {
  dataset: core.CoreDatasetLocator;
  branchName?: core.CoreBranchNameLocator | undefined;
};

export const OrchestrationJobSucceededTriggerDefinitionSchema: z.ZodType<OrchestrationJobSucceededTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({
      dataset: z.lazy(() => core.CoreDatasetLocatorSchema),
      branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
    }),
  );

/**
 * Manually specify all datasets to build.
 */
export type OrchestrationManualTargetDefinition = {
  targets: Array<OrchestrationBuildableLocator>;
};

export const OrchestrationManualTargetDefinitionSchema: z.ZodType<OrchestrationManualTargetDefinition> =
  z.lazy(() =>
    z.strictObject({
      targets: z.array(z.lazy(() => OrchestrationBuildableLocatorSchema)),
    }),
  );

/**
 * Only trigger the Schedule manually. If placed in an AND or OR condition, this Trigger will be ignored.
 */
export type OrchestrationManualTriggerDefinition = {};

export const OrchestrationManualTriggerDefinitionSchema: z.ZodType<OrchestrationManualTriggerDefinition> =
  z.lazy(() => z.strictObject({}));

/**
 * Trigger whenever an update is made to a media set on the target
 * branch. For transactional media sets, this happens when a transaction
 * is committed. For non-transactional media sets, this event happens
 * eventually (but not necessary immediately) after an update.
 */
export type OrchestrationMediaSetUpdatedTriggerDefinition = {
  mediaSetRid: core.CoreMediaSetRidDefinition;
  branchName?: core.CoreBranchNameLocator | undefined;
};

export const OrchestrationMediaSetUpdatedTriggerDefinitionSchema: z.ZodType<OrchestrationMediaSetUpdatedTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({
      mediaSetRid: z.lazy(() => core.CoreMediaSetRidDefinitionSchema),
      branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
    }),
  );

/**
 * Trigger whenever a new JobSpec is put on the dataset and on
 * that branch.
 */
export type OrchestrationNewLogicTriggerDefinition = {
  branchName?: core.CoreBranchNameLocator | undefined;
  dataset: core.CoreDatasetLocator;
};

export const OrchestrationNewLogicTriggerDefinitionSchema: z.ZodType<OrchestrationNewLogicTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({
      branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
      dataset: z.lazy(() => core.CoreDatasetLocatorSchema),
    }),
  );

/**
 * Whether to receive a notification at the end of the build.
 * The notification will be sent to the user that has most recently edited the schedule.
 * No notification will be sent if the schedule has `scopeMode` set to `ProjectScope`.
 */
export type OrchestrationNotificationsEnabledDefinition = boolean;

export const OrchestrationNotificationsEnabledDefinitionSchema: z.ZodType<OrchestrationNotificationsEnabledDefinition> =
  z.lazy(() => z.boolean());

/**
 * Trigger whenever any of the given triggers emit an event.
 */
export type OrchestrationOrTriggerDefinition = {
  triggers: Array<OrchestrationTriggerDefinition>;
};

export const OrchestrationOrTriggerDefinitionSchema: z.ZodType<OrchestrationOrTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({
      triggers: z.array(z.lazy(() => OrchestrationTriggerDefinitionSchema)),
    }),
  );

/**
 * The schedule will only build resources in the following projects.
 */
export type OrchestrationProjectScopeDefinition = {
  projects: Array<filesystem.FilesystemProjectLocator>;
};

export const OrchestrationProjectScopeDefinitionSchema: z.ZodType<OrchestrationProjectScopeDefinition> =
  z.lazy(() =>
    z.strictObject({
      projects: z.array(
        z.lazy(() => filesystem.FilesystemProjectLocatorSchema),
      ),
    }),
  );

/**
 * The duration to wait before retrying after a Job fails.
 */
export type OrchestrationRetryBackoffDurationDefinition =
  core.CoreDurationDefinition;

export const OrchestrationRetryBackoffDurationDefinitionSchema: z.ZodType<OrchestrationRetryBackoffDurationDefinition> =
  z.lazy(() => core.CoreDurationDefinitionSchema);

/**
 * The number of retry attempts for failed Jobs within the Build. A Job's failure is not considered final until
 * all retries have been attempted or an error occurs indicating that retries cannot be performed. Be aware,
 * not all types of failures can be retried.
 */
export type OrchestrationRetryCountDefinition = number;

export const OrchestrationRetryCountDefinitionSchema: z.ZodType<OrchestrationRetryCountDefinition> =
  z.lazy(() => z.int32());

export type OrchestrationScheduleDefinition = {
  displayName?: string | undefined;
  description?: string | undefined;
  paused?: OrchestrationSchedulePausedDefinition | undefined;
  /**
   * The schedule trigger. If the requesting user does not have
   * permission to see the trigger, this will be empty.
   */
  trigger?: OrchestrationTriggerDefinition | undefined;
  action: OrchestrationActionDefinition;
  scopeMode?: OrchestrationScopeModeDefinition | undefined;
  id: string;
};

export const OrchestrationScheduleDefinitionSchema: z.ZodType<OrchestrationScheduleDefinition> =
  z.lazy(() =>
    z.strictObject({
      displayName: z.string().optional(),
      description: z.string().optional(),
      paused: z
        .lazy(() => OrchestrationSchedulePausedDefinitionSchema)
        .optional(),
      trigger: z.lazy(() => OrchestrationTriggerDefinitionSchema).optional(),
      action: z.lazy(() => OrchestrationActionDefinitionSchema),
      scopeMode: z
        .lazy(() => OrchestrationScopeModeDefinitionSchema)
        .optional(),
      id: z.string(),
    }),
  );

/**
 * Trigger whenever the specified schedule fails to complete its
 * action.
 */
export type OrchestrationScheduleFailedTriggerDefinition = {
  schedule: core.CoreScheduleLocator;
};

export const OrchestrationScheduleFailedTriggerDefinitionSchema: z.ZodType<OrchestrationScheduleFailedTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({ schedule: z.lazy(() => core.CoreScheduleLocatorSchema) }),
  );

export type OrchestrationSchedulePausedDefinition = boolean;

export const OrchestrationSchedulePausedDefinitionSchema: z.ZodType<OrchestrationSchedulePausedDefinition> =
  z.lazy(() => z.boolean());

/**
 * Trigger whenever the specified schedule completes its action
 * successfully.
 */
export type OrchestrationScheduleSucceededTriggerDefinition = {
  schedule: core.CoreScheduleLocator;
};

export const OrchestrationScheduleSucceededTriggerDefinitionSchema: z.ZodType<OrchestrationScheduleSucceededTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({ schedule: z.lazy(() => core.CoreScheduleLocatorSchema) }),
  );

/**
 * The boundaries for the schedule build.
 */
export type OrchestrationScopeModeDefinition =
  | { type: "project"; projects: Array<filesystem.FilesystemProjectLocator> }
  | { type: "user" };

export const OrchestrationScopeModeDefinitionSchema: z.ZodType<OrchestrationScopeModeDefinition> =
  z.lazy(() =>
    z.discriminatedUnion("type", [
      z.strictObject({
        type: z.literal("project"),
        projects: z.array(
          z.lazy(() => filesystem.FilesystemProjectLocatorSchema),
        ),
      }),
      z.strictObject({ type: z.literal("user") }),
    ]),
  );

/**
 * Trigger whenever a new transaction is committed to the
 * table on the target branch.
 */
export type OrchestrationTableUpdatedTriggerDefinition = {
  tableRid: core.CoreTableRidDefinition;
  branchName?: core.CoreBranchNameLocator | undefined;
};

export const OrchestrationTableUpdatedTriggerDefinitionSchema: z.ZodType<OrchestrationTableUpdatedTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({
      tableRid: z.lazy(() => core.CoreTableRidDefinitionSchema),
      branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
    }),
  );

/**
 * Trigger on a time based schedule.
 */
export type OrchestrationTimeTriggerDefinition = {
  cronExpression: OrchestrationCronExpressionDefinition;
  timeZone?: core.CoreZoneIdDefinition | undefined;
};

export const OrchestrationTimeTriggerDefinitionSchema: z.ZodType<OrchestrationTimeTriggerDefinition> =
  z.lazy(() =>
    z.strictObject({
      cronExpression: z.lazy(() => OrchestrationCronExpressionDefinitionSchema),
      timeZone: z.lazy(() => core.CoreZoneIdDefinitionSchema).optional(),
    }),
  );

export type OrchestrationTriggerDefinition =
  | {
      type: "jobSucceeded";
      dataset: core.CoreDatasetLocator;
      branchName?: core.CoreBranchNameLocator | undefined;
    }
  | { type: "or"; triggers: Array<OrchestrationTriggerDefinition> }
  | {
      type: "newLogic";
      branchName?: core.CoreBranchNameLocator | undefined;
      dataset: core.CoreDatasetLocator;
    }
  | {
      type: "tableUpdated";
      tableRid: core.CoreTableRidDefinition;
      branchName?: core.CoreBranchNameLocator | undefined;
    }
  | { type: "and"; triggers: Array<OrchestrationTriggerDefinition> }
  | {
      type: "datasetUpdated";
      dataset: core.CoreDatasetLocator;
      branchName?: core.CoreBranchNameLocator | undefined;
    }
  | { type: "scheduleSucceeded"; schedule: core.CoreScheduleLocator }
  | {
      type: "mediaSetUpdated";
      mediaSetRid: core.CoreMediaSetRidDefinition;
      branchName?: core.CoreBranchNameLocator | undefined;
    }
  | {
      type: "time";
      cronExpression: OrchestrationCronExpressionDefinition;
      timeZone?: core.CoreZoneIdDefinition | undefined;
    }
  | { type: "manual" }
  | { type: "scheduleFailed"; schedule: core.CoreScheduleLocator };

export const OrchestrationTriggerDefinitionSchema: z.ZodType<OrchestrationTriggerDefinition> =
  z.lazy(() =>
    z.discriminatedUnion("type", [
      z.strictObject({
        type: z.literal("jobSucceeded"),
        dataset: z.lazy(() => core.CoreDatasetLocatorSchema),
        branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
      }),
      z.strictObject({
        type: z.literal("or"),
        triggers: z.array(z.lazy(() => OrchestrationTriggerDefinitionSchema)),
      }),
      z.strictObject({
        type: z.literal("newLogic"),
        branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
        dataset: z.lazy(() => core.CoreDatasetLocatorSchema),
      }),
      z.strictObject({
        type: z.literal("tableUpdated"),
        tableRid: z.lazy(() => core.CoreTableRidDefinitionSchema),
        branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
      }),
      z.strictObject({
        type: z.literal("and"),
        triggers: z.array(z.lazy(() => OrchestrationTriggerDefinitionSchema)),
      }),
      z.strictObject({
        type: z.literal("datasetUpdated"),
        dataset: z.lazy(() => core.CoreDatasetLocatorSchema),
        branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
      }),
      z.strictObject({
        type: z.literal("scheduleSucceeded"),
        schedule: z.lazy(() => core.CoreScheduleLocatorSchema),
      }),
      z.strictObject({
        type: z.literal("mediaSetUpdated"),
        mediaSetRid: z.lazy(() => core.CoreMediaSetRidDefinitionSchema),
        branchName: z.lazy(() => core.CoreBranchNameLocatorSchema).optional(),
      }),
      z.strictObject({
        type: z.literal("time"),
        cronExpression: z.lazy(
          () => OrchestrationCronExpressionDefinitionSchema,
        ),
        timeZone: z.lazy(() => core.CoreZoneIdDefinitionSchema).optional(),
      }),
      z.strictObject({ type: z.literal("manual") }),
      z.strictObject({
        type: z.literal("scheduleFailed"),
        schedule: z.lazy(() => core.CoreScheduleLocatorSchema),
      }),
    ]),
  );

/**
 * Target the specified datasets along with all upstream datasets except the ignored datasets.
 */
export type OrchestrationUpstreamTargetDefinition = {
  /**
   * The target datasets.
   */
  targets: Array<OrchestrationBuildableLocator>;
  /**
   * The datasets to ignore when calculating the final set of dataset to build.
   */
  ignored?: Array<OrchestrationBuildableLocator> | undefined;
};

export const OrchestrationUpstreamTargetDefinitionSchema: z.ZodType<OrchestrationUpstreamTargetDefinition> =
  z.lazy(() =>
    z.strictObject({
      targets: z.array(z.lazy(() => OrchestrationBuildableLocatorSchema)),
      ignored: z
        .array(z.lazy(() => OrchestrationBuildableLocatorSchema))
        .optional(),
    }),
  );

/**
 * When triggered, the schedule will build all resources that the
 * associated user is permitted to build.
 */
export type OrchestrationUserScopeDefinition = {};

export const OrchestrationUserScopeDefinitionSchema: z.ZodType<OrchestrationUserScopeDefinition> =
  z.lazy(() => z.strictObject({}));
