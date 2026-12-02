/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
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

import type { Cell, RowData, Table } from "@tanstack/react-table";
import classNames from "classnames";
import React, {
  type ReactElement,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { NonIdealState } from "../shared/NonIdealState.js";
import { PortalContainerProvider } from "../shared/PortalContainerContext.js";
import { BlueprintTable } from "./BlueprintTable.js";
import { useFocusedRow } from "./hooks/useFocusedRow.js";
import { LoadingStateTable } from "./LoadingStateTable.js";
import { TableBody } from "./TableBody.js";
import { TableEditContainer } from "./TableEditContainer.js";
import { TableHeader } from "./TableHeader.js";
import type { HeaderMenuFeatureFlags } from "./TableHeaderWithPopover.js";
import { SCROLL_FETCH_THRESHOLD } from "./utils/constants.js";
import { isColumnDeclaredEditable } from "./utils/editableUtils.js";
import {
  PortalTrackerProvider,
  usePortalTracker,
} from "./utils/PortalTracker.js";
import type {
  CellEditInfo,
  EditableConfig,
  EditFieldConfig,
} from "./utils/types.js";

import styles from "./Table.module.css";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData = unknown, TValue = unknown> {
    columnName?: string;
    isAsyncColumn?: boolean;
    isVisible?: boolean;
    editable?: boolean | ((object: TData) => boolean);
    dataType?: string;
    /**
     * For columns backed by a `"marking"` property, the marking subtype as
     * surfaced by the platform: `"CBAC"` for classification-based access
     * control or `"MANDATORY"` for mandatory markings. Absent for
     * non-marking columns and for marking columns whose subtype isn't
     * exposed.
     */
    markingType?: "CBAC" | "MANDATORY";
    editFieldConfig?: EditFieldConfig<TData>;
    validateEdit?: (value: unknown) => Promise<string | undefined>;
  }
  interface TableMeta<TData extends RowData = unknown> {
    onCellEdit?: (cellId: string, info: CellEditInfo<TData, unknown>) => void;
    onCellValidationError?: (cellId: string, error: string) => void;
    clearCellValidationError?: (cellId: string) => void;
    cellEdits?: Record<string, CellEditInfo<TData, unknown>>;
    isInEditMode?: boolean;
    validationErrors?: Map<string, string>;
    focusedRowId?: string | null;
  }
}

export interface BaseTableProps<TData extends RowData> {
  /**
   * The TanStack React Table instance backing the table. Build it with
   * `useReactTable` (see the `useColumnDefs` / `useObjectTableData` hooks for
   * the pieces `ObjectTable` itself feeds in).
   */
  table: Table<TData>;

  /**
   * Whether a fetch is in flight. While loading with no rows yet, a skeleton
   * table is rendered in place of the header and body; while loading with rows
   * already present, an extra skeleton row is appended and further
   * `fetchNextPage` calls are suppressed.
   */
  isLoading?: boolean;

  /**
   * Loads the next page of rows. Called when the user scrolls near the bottom
   * of the table. Omit it to disable infinite scrolling.
   */
  fetchNextPage?: () => Promise<void>;

  /**
   * Called when a row is clicked.
   *
   * @param row The row data of the clicked row
   */
  onRowClick?: (row: TData) => void;

  /**
   * Called when a column header is clicked.
   *
   * The dropdown menu trigger is excluded — clicking the chevron opens the
   * header menu instead of firing this callback.
   *
   * @param columnId The id of the clicked column
   */
  onColumnHeaderClick?: (columnId: string) => void;

  /**
   * The height of each row in pixels. Also drives row virtualization, so an
   * accurate value keeps scrolling smooth.
   *
   * @default 40
   */
  rowHeight?: number;

  /**
   * If provided, will render this context menu when right clicking on a cell
   */
  renderCellContextMenu?: (
    row: TData,
    cell: Cell<TData, unknown>,
  ) => React.ReactNode;

  /**
   * Toggles which items appear in the column header menu (sorting, pinning,
   * resizing, and so on). Every flag defaults to shown. See
   * {@link HeaderMenuFeatureFlags}.
   */
  headerMenuFeatureFlags?: HeaderMenuFeatureFlags;

  /**
   * Wiring for inline cell editing — pending edits, edit-mode state, and the
   * submit/clear/validation callbacks. Omit it to render a read-only table.
   * `useEditableTable` produces this shape. See {@link EditableConfig}.
   */
  editableConfig?: EditableConfig<TData, unknown>;

  /**
   * Whether to render the bottom edit footer. Defaults to `true`; the
   * footer is only rendered when the table has at least one editable
   * column (`hasEditableColumns`).
   */
  showEditFooter?: boolean;

  /**
   * The row ID of the row to render as visually focused. When provided, focus state is controlled by the caller.
   */
  focusedRowId?: string | null;

  /**
   * Fires whenever the focused row changes, in both controlled and
   * uncontrolled modes.
   */
  onFocusedRowChanged?: (row: TData | null) => void;

  /**
   * Render override for the empty state. Called when the table has no
   * rows and no error. When omitted, a default "No Data" indicator is
   * rendered.
   */
  renderEmptyState?: () => React.ReactNode;

  /**
   * A fetch error to surface. When set, an error message is rendered in place
   * of the empty state.
   */
  error?: Error;

  /**
   * Returns extra HTML attributes (typically `data-*`) to apply to each
   * row element. Use this to drive conditional row styling
   */
  getRowAttributes?: (object: TData) => Record<string, string | undefined>;

  /**
   * Tries Blueprint's grid renderer for populated tables. Tables with right-pinned
   * columns, grouped headers, or custom row attributes retain the HTML renderer.
   * This option is experimental while those features are evaluated.
   */
  experimentalBlueprintTable?: boolean;

  /**
   * Class name applied to the table's outermost wrapper element.
   */
  className?: string;
}

export function BaseTable<TData extends RowData>(
  props: BaseTableProps<TData>,
): ReactElement {
  return (
    <PortalTrackerProvider>
      <BaseTableInner {...props} />
    </PortalTrackerProvider>
  );
}

function BaseTableInner<TData extends RowData>({
  table,
  isLoading,
  fetchNextPage,
  onRowClick,
  onColumnHeaderClick,
  rowHeight,
  renderCellContextMenu,
  className,
  error,
  headerMenuFeatureFlags,
  editableConfig,
  getRowAttributes,
  experimentalBlueprintTable,
  showEditFooter = true,
  renderEmptyState,
  focusedRowId: focusedRowIdProp,
  onFocusedRowChanged,
}: BaseTableProps<TData>): ReactElement {
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const objectTablePortalRef = useRef<HTMLDivElement>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const getRowById = useCallback(
    (id: string) => {
      try {
        return table.getRow(id, true)?.original ?? null;
      } catch {
        // table.getRow throws when the id no longer matches a row
        // (e.g. the row was removed or has not loaded yet). Treat a
        // missing row as "no focus" rather than crashing.
        return null;
      }
    },
    [table],
  );

  const { focusedRowId, setFocusedRowId } = useFocusedRow<TData>({
    focusedRowId: focusedRowIdProp,
    onFocusedRowChanged,
    getRowById,
  });
  const portalTracker = usePortalTracker();

  // Sync focusedRowId into table meta so cell renderers (which only
  // receive `table`) can read it without extra prop drilling.
  // Assigned synchronously so children see the current value in the
  // same render pass. This is safe because meta is a mutable bag that
  // TanStack Table never snapshots or shallow-compares.
  if (table.options.meta) {
    table.options.meta.focusedRowId = focusedRowId;
  }

  // Using a ref to prevent duplicate fetches from rapid scroll events while a fetch is in-flight
  const fetchingRef = useRef(false);

  useEffect(() => {
    if (!isLoading || fetchNextPage == null) {
      setIsLoadingMore(false);
    }
  }, [isLoading, fetchNextPage]);

  const fetchMore = useCallback(async () => {
    if (
      fetchingRef.current ||
      isLoadingMore ||
      isLoading ||
      fetchNextPage == null
    ) {
      return;
    }
    fetchingRef.current = true;
    setIsLoadingMore(true);
    try {
      await fetchNextPage();
    } finally {
      fetchingRef.current = false;
    }
  }, [fetchNextPage, isLoading, isLoadingMore]);

  const fetchMoreOnEndReached = useCallback(
    async (containerRefElement?: HTMLDivElement | null) => {
      if (containerRefElement) {
        const { scrollHeight, scrollTop, clientHeight } = containerRefElement;
        if (scrollHeight - scrollTop - clientHeight < SCROLL_FETCH_THRESHOLD) {
          await fetchMore();
        }
      }
    },
    [fetchMore],
  );

  const handleScroll = useCallback(
    async (e: React.UIEvent<HTMLDivElement>) => {
      await fetchMoreOnEndReached(e.currentTarget);
    },
    [fetchMoreOnEndReached],
  );

  const rows = table.getRowModel().rows;
  const headerGroups = table.getHeaderGroups();
  const hasData = rows.length > 0;
  const useBlueprintTable =
    experimentalBlueprintTable === true &&
    hasData &&
    getRowAttributes == null &&
    headerGroups.length === 1 &&
    headerGroups[0].headers.length > 0 &&
    !table
      .getVisibleLeafColumns()
      .some((column) => column.getIsPinned() === "right");

  const hasEditableColumns = table
    .getAllColumns()
    .some((column) =>
      isColumnDeclaredEditable(column.columnDef.meta?.editable),
    );

  // Use pointerdown instead of click to detect outside interactions.
  // The dropdown dismiss layer intercepts
  // pointerdown to close the popup. By the time the click event fires,
  // the backdrop is unmounted and event.target falls through to <body>,
  // which would incorrectly trigger the outside-click handler.
  // At pointerdown time the backdrop is still in the DOM, so
  // portalTracker.containsElement correctly identifies it.
  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        tableContainerRef.current &&
        !tableContainerRef.current.contains(target) &&
        !portalTracker?.containsElement(target)
      ) {
        setFocusedRowId(null);
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);
    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, [portalTracker, setFocusedRowId]);

  return (
    <PortalContainerProvider container={objectTablePortalRef}>
      <div
        ref={objectTablePortalRef}
        className={classNames(styles.osdkTableWrapper, className)}
      >
        <div
          ref={tableContainerRef}
          className={classNames(styles.osdkTableContainer, {
            [styles.osdkBlueprintTableContainer]: useBlueprintTable,
          })}
          onScroll={useBlueprintTable ? undefined : handleScroll}
        >
          {useBlueprintTable ? (
            <BlueprintTable
              table={table}
              rows={rows}
              headers={headerGroups[0].headers}
              rowHeight={rowHeight}
              isLoadingMore={isLoadingMore}
              onRowClick={onRowClick}
              onColumnHeaderClick={onColumnHeaderClick}
              renderCellContextMenu={renderCellContextMenu}
              headerMenuFeatureFlags={headerMenuFeatureFlags}
              focusedRowId={focusedRowId}
              setFocusedRowId={setFocusedRowId}
              isInEditMode={editableConfig?.editModeState.isActive}
              onLoadMore={fetchMore}
            />
          ) : (
            <table>
              {isLoading && !hasData ? (
                <LoadingStateTable
                  table={table}
                  headerGroups={headerGroups}
                  rowHeight={rowHeight}
                  tableContainerRef={tableContainerRef}
                />
              ) : (
                <>
                  <TableHeader
                    table={table}
                    headerMenuFeatureFlags={headerMenuFeatureFlags}
                    onColumnHeaderClick={onColumnHeaderClick}
                  />
                  <TableBody
                    rows={rows}
                    tableContainerRef={tableContainerRef}
                    onRowClick={onRowClick}
                    rowHeight={rowHeight}
                    renderCellContextMenu={renderCellContextMenu}
                    isLoadingMore={isLoadingMore}
                    headerGroups={headerGroups}
                    focusedRowId={focusedRowId}
                    setFocusedRowId={setFocusedRowId}
                    isInEditMode={editableConfig?.editModeState.isActive}
                    getRowAttributes={getRowAttributes}
                  />
                </>
              )}
            </table>
          )}
          {!hasData &&
            !isLoading &&
            error == null &&
            (renderEmptyState != null ? (
              renderEmptyState()
            ) : (
              <NonIdealState
                className={styles.osdkTableNonIdealState}
                message={"No Data"}
              />
            ))}
          {error != null && (
            <NonIdealState
              className={styles.osdkTableNonIdealState}
              message={`Error Loading Data: ${error.message}`}
            />
          )}
        </div>
        {showEditFooter && hasEditableColumns && editableConfig && (
          <TableEditContainer
            editableConfig={editableConfig}
            hasFocusedRow={focusedRowId != null}
          />
        )}
      </div>
    </PortalContainerProvider>
  );
}
