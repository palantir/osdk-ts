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

import React from "react";

import type {
  ObjectEditEventData,
  PropertyChange,
  PropertyValue,
  RenderEditHistoryPropertyValue,
} from "../ObjectEditHistoryApi.js";
import { getPropertyChangeType } from "../utils/editHistoryUtils.js";
import { PropertyValueText } from "./PropertyValueText.js";

import styles from "./ObjectEditEventCard.module.css";

/** Values in the one-line summary are shortened more than in the list. */
const SUMMARY_VALUE_MAX_CHARACTERS = 40;

interface ObjectEditEventSummaryProps {
  eventData: ObjectEditEventData;
  /** The edited object's name, or nothing to leave it out of the sentence. */
  objectName: React.ReactNode;
  /** The user who made the edit, appended as "by {attribution}". */
  attribution: React.ReactNode;
  renderPropertyValue?: RenderEditHistoryPropertyValue;
}

/**
 * One sentence describing an edit, in passive voice with attribution, e.g.
 * "WO-1042 Status changed from Open to In progress by Jon Bell".
 */
export const ObjectEditEventSummary: React.NamedExoticComponent<ObjectEditEventSummaryProps> =
  React.memo(function ObjectEditEventSummaryFn({
    eventData,
    objectName,
    attribution,
    renderPropertyValue,
  }: ObjectEditEventSummaryProps): React.ReactElement {
    const args: SummaryArgs = { objectName, renderPropertyValue };
    return (
      <>
        {getSummary(eventData, args)}
        {" by "}
        <span className={styles.emphasis}>{attribution}</span>
      </>
    );
  });

interface SummaryArgs {
  objectName: React.ReactNode;
  renderPropertyValue: RenderEditHistoryPropertyValue | undefined;
}

function getSummary(
  eventData: ObjectEditEventData,
  args: SummaryArgs,
): React.ReactNode {
  switch (eventData.type) {
    case "create":
      return withSubject(args, "created", "Created");
    case "delete":
      return withSubject(args, "deleted", "Deleted");
    case "modify":
      return getModifySummary(eventData.changes, args);
  }
}

function getModifySummary(
  changes: readonly PropertyChange[],
  args: SummaryArgs,
): React.ReactNode {
  const actualChanges = changes.filter(
    (change) => getPropertyChangeType(change) !== "unchanged",
  );
  const [onlyActualChange] = actualChanges;
  if (actualChanges.length === 1 && onlyActualChange != null) {
    return getSinglePropertyChangeSummary(onlyActualChange, args);
  }
  if (actualChanges.length > 1) {
    return (
      <>
        <strong className={styles.emphasis}>{actualChanges.length}</strong>
        {" edits"}
        {args.objectName != null && <> to {args.objectName}</>}
      </>
    );
  }
  return getNoActualChangesSummary(changes, args);
}

function getSinglePropertyChangeSummary(
  change: PropertyChange,
  args: SummaryArgs,
): React.ReactNode {
  const subject = (
    <>
      {args.objectName != null && <>{args.objectName} </>}
      <span className={styles.emphasis}>{change.propertyName}</span>
    </>
  );
  const previousValue = renderSummaryValue(
    change.previousValue,
    change.propertyName,
    args,
  );
  const newValue = renderSummaryValue(
    change.newValue,
    change.propertyName,
    args,
  );

  switch (getPropertyChangeType(change)) {
    case "added":
      return (
        <>
          {subject} set to {newValue}
        </>
      );
    case "deleted":
      return (
        <>
          {subject} cleared (was {previousValue})
        </>
      );
    case "modified":
    case "unchanged":
      return (
        <>
          {subject} changed from {previousValue} to {newValue}
        </>
      );
  }
}

function getNoActualChangesSummary(
  unchanged: readonly PropertyChange[],
  args: SummaryArgs,
): React.ReactNode {
  const [onlyChange] = unchanged;
  if (unchanged.length === 1 && onlyChange != null) {
    return (
      <>
        {args.objectName != null && <>{args.objectName} </>}
        <span className={styles.emphasis}>{onlyChange.propertyName}</span>
        {" kept "}
        {renderSummaryValue(onlyChange.newValue, onlyChange.propertyName, args)}
      </>
    );
  }
  return (
    <>
      <strong className={styles.emphasis}>{unchanged.length}</strong>
      {" properties"}
      {args.objectName != null && <> on {args.objectName}</>}
      {" kept unchanged"}
    </>
  );
}

function withSubject(
  args: SummaryArgs,
  verb: string,
  sentenceStart: string,
): React.ReactNode {
  return args.objectName != null ? (
    <>
      {args.objectName} {verb}
    </>
  ) : (
    sentenceStart
  );
}

function renderSummaryValue(
  value: PropertyValue | undefined,
  propertyName: string,
  args: SummaryArgs,
): React.ReactNode {
  return (
    <strong className={styles.summaryValue}>
      <PropertyValueText
        value={value}
        propertyName={propertyName}
        maxCharacters={SUMMARY_VALUE_MAX_CHARACTERS}
        renderPropertyValue={args.renderPropertyValue}
      />
    </strong>
  );
}
