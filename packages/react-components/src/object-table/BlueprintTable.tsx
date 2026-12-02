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
  Cell as BlueprintCell,
  Column as BlueprintColumn,
  ColumnHeaderCell,
  Regions,
  RenderMode,
  Table as BlueprintGrid,
  TableLoadingOption,
} from "@blueprintjs/table";
import {
  flexRender,
  type Cell as TanStackCell,
  type Header,
  type Row,
  type RowData,
  type SortingState,
  type Table,
  type VisibilityState,
} from "@tanstack/react-table";
import classNames from "classnames";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { CellContextMenu } from "./CellContextMenu.js";
import { type ColumnConfig, ColumnConfigDialog } from "./ColumnConfigDialog.js";
import { MultiColumnSortDialog } from "./MultiColumnSortDialog.js";
import { TableHeaderContent } from "./TableHeaderContent.js";
import {
  type HeaderMenuFeatureFlags,
  TableHeaderWithPopover,
} from "./TableHeaderWithPopover.js";
import {
  DEFAULT_LOADING_COLUMN_WIDTH,
  DEFAULT_ROW_HEIGHT,
  MIN_LOADING_ROWS,
  SELECTION_COLUMN_ID,
} from "./utils/constants.js";
import { getHeaderName } from "./utils/getHeaderName.js";
import { shouldShowEditableCell } from "./utils/shouldShowEditableCell.js";
import type { ColumnOption } from "./utils/types.js";

import styles from "./BlueprintTable.module.css";

interface BlueprintTableProps<TData extends RowData> {
  table: Table<TData>;
  rows: Array<Row<TData>>;
  containerRef: React.RefObject<HTMLDivElement>;
  isInitialLoading: boolean;
  rowHeight?: number;
  isLoadingMore: boolean;
  onRowClick?: (row: TData) => void;
  onColumnHeaderClick?: (columnId: string) => void;
  renderCellContextMenu?: (
    row: TData,
    cell: TanStackCell<TData, unknown>,
  ) => React.ReactNode;
  headerMenuFeatureFlags?: HeaderMenuFeatureFlags;
  focusedRowId: string | null;
  setFocusedRowId: (id: string | null) => void;
  isInEditMode?: boolean;
  getRowAttributes?: (object: TData) => Record<string, string | undefined>;
  onLoadMore: () => Promise<void>;
}

interface BlueprintBodyCellProps<TData extends RowData> {
  cell: TanStackCell<TData, unknown>;
  rowIndex: number;
  columnIndex: number;
  isFocused: boolean;
  rowAttributes?: Record<string, string>;
  onRowClick?: (row: TData) => void;
  renderCellContextMenu?: BlueprintTableProps<TData>["renderCellContextMenu"];
  setFocusedRowId: (id: string | null) => void;
  isInEditMode?: boolean;
}

function BlueprintBodyCell<TData extends RowData>({
  cell,
  rowIndex,
  columnIndex,
  isFocused,
  rowAttributes,
  onRowClick,
  renderCellContextMenu,
  setFocusedRowId,
  isInEditMode,
}: BlueprintBodyCellProps<TData>): React.ReactElement {
  const contentRef = useRef<HTMLDivElement>(null);
  const [contextMenuPosition, setContextMenuPosition] = useState<{
    left: number;
    top: number;
    width: number;
  } | null>(null);
  const isSelectionColumn = cell.column.id === SELECTION_COLUMN_ID;
  const isEditable = shouldShowEditableCell(
    cell.column.columnDef.meta?.editable,
    cell.row.original,
    cell.getContext().table.options.meta?.onCellEdit,
    cell.getContext().table.options.meta?.isInEditMode,
  );

  const handleContextMenu = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isSelectionColumn || renderCellContextMenu == null) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const rect = contentRef.current?.getBoundingClientRect();
    if (rect != null) {
      setContextMenuPosition({
        left: rect.left,
        top: rect.bottom,
        width: rect.width,
      });
    }
  };

  return (
    <>
      <div
        ref={contentRef}
        className={styles.osdkBlueprintCellContent}
        {...rowAttributes}
        data-editable={isEditable ? "true" : undefined}
        data-row-index={rowIndex}
        data-column-index={columnIndex}
        data-focused={isFocused}
        data-selected={cell.row.getIsSelected()}
        role="gridcell"
        tabIndex={0}
        onClickCapture={() => setFocusedRowId(cell.row.id)}
        onClick={() => {
          if (!isInEditMode) {
            onRowClick?.(cell.row.original);
          }
        }}
        onKeyDown={(event) => {
          if (
            event.target === event.currentTarget &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            setFocusedRowId(cell.row.id);
            if (!isInEditMode) {
              onRowClick?.(cell.row.original);
            }
          }
        }}
        onContextMenu={handleContextMenu}
      >
        {flexRender(cell.column.columnDef.cell, cell.getContext())}
      </div>
      {contextMenuPosition != null && renderCellContextMenu != null && (
        <CellContextMenu
          cell={cell}
          position={contextMenuPosition}
          onClose={() => setContextMenuPosition(null)}
          renderContent={renderCellContextMenu}
        />
      )}
    </>
  );
}

interface HeaderRendererOptions<TData extends RowData> {
  table: Table<TData>;
  header: Header<TData, unknown>;
  headers: Array<Header<TData, unknown>>;
  columnOptions: ColumnOption[];
  headerMenuFeatureFlags?: HeaderMenuFeatureFlags;
  onColumnHeaderClick?: (columnId: string) => void;
  onOpenColumnConfig: () => void;
  onOpenMultiSort: () => void;
}

function createHeaderRenderer<TData extends RowData>({
  table,
  header,
  headers,
  columnOptions,
  headerMenuFeatureFlags,
  onColumnHeaderClick,
  onOpenColumnConfig,
  onOpenMultiSort,
}: HeaderRendererOptions<TData>) {
  return () => (
    <ColumnHeaderCell
      className={classNames({
        [styles.osdkBlueprintNonResizableHeader]: !header.column.getCanResize(),
        [styles.osdkBlueprintFrozenHeader]:
          header.column.getIsPinned() === "left",
      })}
      name={getHeaderName(header.column, headers)}
      nameRenderer={() => (
        <div className={styles.osdkBlueprintHeaderContent}>
          {header.id === SELECTION_COLUMN_ID ? (
            <TableHeaderContent header={header} />
          ) : (
            <TableHeaderWithPopover
              table={table}
              header={header}
              isColumnPinned={header.column.getIsPinned()}
              columnOptions={columnOptions}
              featureFlags={headerMenuFeatureFlags}
              onOpenColumnConfig={onOpenColumnConfig}
              onOpenMultiSort={onOpenMultiSort}
              onColumnHeaderClick={onColumnHeaderClick}
            />
          )}
        </div>
      )}
    />
  );
}

interface CellRendererOptions<TData extends RowData> {
  rows: Array<Row<TData>>;
  rowAttributes: Array<Record<string, string> | undefined>;
  columnIndex: number;
  onRowClick?: (row: TData) => void;
  renderCellContextMenu?: BlueprintTableProps<TData>["renderCellContextMenu"];
  focusedRowId: string | null;
  setFocusedRowId: (id: string | null) => void;
  isInEditMode?: boolean;
}

function createCellRenderer<TData extends RowData>({
  rows,
  rowAttributes,
  columnIndex,
  onRowClick,
  renderCellContextMenu,
  focusedRowId,
  setFocusedRowId,
  isInEditMode,
}: CellRendererOptions<TData>) {
  return (rowIndex: number) => {
    const cell = rows[rowIndex]?.getVisibleCells()[columnIndex];
    return cell == null ? (
      <BlueprintCell loading={true} />
    ) : (
      <BlueprintCell
        interactive={true}
        className={
          focusedRowId === cell.row.id
            ? styles.osdkBlueprintFocusedCell
            : undefined
        }
      >
        <BlueprintBodyCell
          cell={cell}
          rowIndex={rowIndex}
          columnIndex={columnIndex}
          isFocused={focusedRowId === cell.row.id}
          rowAttributes={rowAttributes[rowIndex]}
          onRowClick={onRowClick}
          renderCellContextMenu={renderCellContextMenu}
          setFocusedRowId={setFocusedRowId}
          isInEditMode={isInEditMode}
        />
      </BlueprintCell>
    );
  };
}

function renderLoadingHeader(): React.ReactElement {
  return <ColumnHeaderCell loading={true} />;
}

function renderLoadingCell(): React.ReactElement {
  return <BlueprintCell loading={true} />;
}

export function BlueprintTable<TData extends RowData>({
  table,
  rows,
  containerRef,
  isInitialLoading,
  rowHeight = DEFAULT_ROW_HEIGHT,
  isLoadingMore,
  onRowClick,
  onColumnHeaderClick,
  renderCellContextMenu,
  headerMenuFeatureFlags,
  focusedRowId,
  setFocusedRowId,
  isInEditMode,
  getRowAttributes,
  onLoadMore,
}: BlueprintTableProps<TData>): React.ReactElement {
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [multiSortDialogOpen, setMultiSortDialogOpen] = useState(false);
  const [loadingShape, setLoadingShape] = useState({
    columns: 5,
    rows: MIN_LOADING_ROWS,
  });
  const headerGroups = table.getHeaderGroups();
  const headers = headerGroups[headerGroups.length - 1]?.headers ?? [];
  const allHeaders = headerGroups.flatMap((group) => group.headers);
  const hasLoadedHeaders =
    headers.length > (table.options.enableRowSelection ? 1 : 0);
  const showPlaceholderColumns = isInitialLoading && !hasLoadedHeaders;
  const placeholderColumnCount = showPlaceholderColumns
    ? loadingShape.columns
    : 0;
  const rowAttributes = useMemo(
    () =>
      rows.map((row) =>
        getRowAttributes == null
          ? undefined
          : Object.fromEntries(
              Object.entries(getRowAttributes(row.original)).filter(
                (entry): entry is [string, string] => entry[1] != null,
              ),
            ),
      ),
    [getRowAttributes, rows],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!isInitialLoading || container == null) {
      return;
    }
    const updateShape = () => {
      setLoadingShape({
        columns: Math.max(
          1,
          Math.ceil(container.clientWidth / DEFAULT_LOADING_COLUMN_WIDTH),
        ),
        rows: Math.max(
          MIN_LOADING_ROWS,
          Math.ceil((container.clientHeight - 30) / rowHeight),
        ),
      });
    };
    updateShape();
    const observer = new ResizeObserver(updateShape);
    observer.observe(container);
    return () => observer.disconnect();
  }, [containerRef, isInitialLoading, rowHeight]);

  const columnOptions: ColumnOption[] = table
    .getAllColumns()
    .filter((column) => column.id !== SELECTION_COLUMN_ID)
    .map((column) => ({
      id: column.id,
      name: getHeaderName(column, allHeaders),
      canSort: column.getCanSort(),
      dataType: column.columnDef.meta?.dataType,
    }));
  const selectedRegions = rows.flatMap((row, index) =>
    row.getIsSelected() ? [Regions.row(index)] : [],
  );

  const handleColumnWidthChanged = useCallback(
    (index: number, width: number) => {
      const currentHeaderGroups = table.getHeaderGroups();
      const column =
        currentHeaderGroups[currentHeaderGroups.length - 1]?.headers[index]
          ?.column;
      if (column?.getCanResize()) {
        table.setColumnSizing((current) => ({
          ...current,
          [column.id]: width,
        }));
      }
    },
    [table],
  );

  const handleVisibleCellsChange = useCallback(
    ({ rowIndexEnd }: { rowIndexEnd: number }) => {
      if (rows.length > 0 && rowIndexEnd >= rows.length - 1) {
        void onLoadMore();
      }
    },
    [onLoadMore, rows.length],
  );

  const handleApplyColumnConfig = useCallback(
    (updates: ColumnConfig[]) => {
      const newVisibilityState: VisibilityState = {};
      for (const update of updates) {
        newVisibilityState[update.columnId] = update.isVisible;
      }
      table.setColumnOrder(updates.map((column) => column.columnId));
      table.setColumnVisibility(newVisibilityState);
    },
    [table],
  );

  const handleApplyMultiSort = useCallback(
    (sortColumns: SortingState) => {
      setMultiSortDialogOpen(false);
      table.setSorting(sortColumns);
    },
    [table],
  );

  const blueprintColumns = showPlaceholderColumns
    ? Array.from({ length: placeholderColumnCount }, (_, index) => (
        <BlueprintColumn
          key={`loading-column-${index}`}
          id={`loading-column-${index}`}
          name=""
          columnHeaderCellRenderer={renderLoadingHeader}
          cellRenderer={renderLoadingCell}
        />
      ))
    : headers.map((header, columnIndex) => (
        <BlueprintColumn
          key={header.id}
          id={header.id}
          name={getHeaderName(header.column, headers)}
          columnHeaderCellRenderer={createHeaderRenderer({
            table,
            header,
            headers,
            columnOptions,
            headerMenuFeatureFlags,
            onColumnHeaderClick,
            onOpenColumnConfig: () => setConfigDialogOpen(true),
            onOpenMultiSort: () => setMultiSortDialogOpen(true),
          })}
          cellRenderer={createCellRenderer({
            rows,
            rowAttributes,
            columnIndex,
            onRowClick,
            renderCellContextMenu,
            focusedRowId,
            setFocusedRowId,
            isInEditMode,
          })}
        />
      ));

  return (
    <>
      <BlueprintGrid
        className={styles.osdkBlueprintTable}
        numRows={
          isInitialLoading
            ? loadingShape.rows
            : rows.length + Number(isLoadingMore)
        }
        defaultRowHeight={rowHeight}
        columnWidths={
          showPlaceholderColumns
            ? Array.from(
                { length: placeholderColumnCount },
                () => DEFAULT_LOADING_COLUMN_WIDTH,
              )
            : headers.map((header) => header.getSize())
        }
        numFrozenColumns={
          showPlaceholderColumns
            ? 0
            : headers.filter((header) => header.column.getIsPinned() === "left")
                .length
        }
        loadingOptions={
          isInitialLoading
            ? showPlaceholderColumns
              ? [TableLoadingOption.CELLS, TableLoadingOption.COLUMN_HEADERS]
              : [TableLoadingOption.CELLS]
            : undefined
        }
        enableRowHeader={false}
        enableRowResizing={false}
        enableColumnResizing={
          !isInitialLoading && headerMenuFeatureFlags?.showResizeItem !== false
        }
        enableColumnReordering={false}
        selectionModes={[]}
        selectedRegions={selectedRegions}
        forceRerenderOnSelectionChange={true}
        renderMode={isInEditMode ? RenderMode.NONE : RenderMode.BATCH_ON_UPDATE}
        onColumnWidthChanged={handleColumnWidthChanged}
        onVisibleCellsChange={handleVisibleCellsChange}
        cellRendererDependencies={[
          rows,
          table.getState(),
          focusedRowId,
          isInEditMode,
          onRowClick,
          renderCellContextMenu,
          rowAttributes,
        ]}
      >
        {blueprintColumns}
      </BlueprintGrid>
      {columnOptions.length > 0 && (
        <ColumnConfigDialog
          isOpen={configDialogOpen}
          onClose={() => setConfigDialogOpen(false)}
          columnOptions={columnOptions}
          currentVisibility={table.getState().columnVisibility}
          currentColumnOrder={table.getState().columnOrder}
          onApply={handleApplyColumnConfig}
        />
      )}
      {columnOptions.some((column) => column.canSort) && (
        <MultiColumnSortDialog
          isOpen={multiSortDialogOpen}
          onClose={() => setMultiSortDialogOpen(false)}
          columnOptions={columnOptions}
          currentSorting={table.getState().sorting}
          onApply={handleApplyMultiSort}
        />
      )}
    </>
  );
}
