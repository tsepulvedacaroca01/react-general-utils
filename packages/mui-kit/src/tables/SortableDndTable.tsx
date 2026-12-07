'use client';

import type { DragEndEvent } from '@dnd-kit/core';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import type { TableProps } from '@mui/material/Table';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import getValueFromString from '@tsepulvedacaroca01/react-utils/objects/getValueFromString';
import { m } from 'framer-motion';
import React from 'react';

import useReducedMotionSafe from '../animation/useReducedMotionSafe';
import Tooltip from '../tooltips/Tooltip';
import HeaderHelp from './HeaderHelp';
import NoRecords from './NoRecords';
import TableErrorState from './TableErrorState';
import { getPaginationActions } from './TablePaginationActions';
import type { HeaderRowProps, RenderRowProps } from './types';

export type SortableDndTableChangeParams = {
  page: number;
  rowsPerPage: number;
  event: 'rowsPerPage' | 'changePage';
};

export type SortableDndTableProps<T extends { pk: string | number }> = Omit<TableProps, 'data'> & {
  headers: HeaderRowProps<T>[];
  data: T[];
  renderRow?: RenderRowProps<T>;
  serverSide?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  striped?: boolean;
  disableDrag?: boolean;
  disableDragReason?: string;
  dragTooltip?: string;
  totalRows?: number;
  page?: number;
  rowsPerPage?: number;
  rowsPerPageOptions?: number[];
  pagination?: boolean;
  disableTopPagination?: boolean;
  disableBottomPagination?: boolean;
  labelRowsPerPage?: string;
  noRecordsElement?: React.ReactNode;
  dragHandleColumn: string;
  onSortEnd: (event: DragEndEvent) => void;
  onChangeFilter?: (params: SortableDndTableChangeParams) => void;
};

type SortableTableRowProps<T extends { pk: string | number }> = {
  row: T;
  rowIndex: number;
  headers: HeaderRowProps<T>[];
  renderRow: RenderRowProps<T>;
  data: T[];
  serverSide: boolean;
  page: number;
  rowsPerPage: number;
  dragHandleColumn: string;
  striped: boolean;
  disableDrag: boolean;
  disableDragReason?: string;
  dragTooltip: string;
  reducedMotion: boolean;
};

function SortableTableRow<T extends { pk: string | number }>({
  row,
  rowIndex,
  headers,
  renderRow,
  data,
  serverSide,
  page,
  rowsPerPage,
  dragHandleColumn,
  striped,
  disableDrag,
  disableDragReason,
  dragTooltip,
  reducedMotion,
}: SortableTableRowProps<T>) {
  const { setNodeRef, transform, transition, attributes, listeners, isDragging } = useSortable({
    id: row.pk,
    disabled: disableDrag,
  });

  const indexInTable = serverSide ? rowIndex : (page - 1) * rowsPerPage + rowIndex;

  return (
    <TableRow
      ref={setNodeRef}
      component={m.tr}
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: isDragging ? 0.5 : 1 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.3, delay: rowIndex * 0.075 }}
      sx={striped && rowIndex % 2 === 1 ? { bgcolor: 'action.hover' } : undefined}
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition ?? undefined,
        zIndex: isDragging ? 100 : 'auto',
        position: isDragging ? 'relative' : undefined,
      }}
    >
      {headers.map(({ id, keyDisplay, cellProps: headerCellProps = {} }, headerIndex) => {
        if (String(id) === dragHandleColumn) {
          return (
            <TableCell key={`drag-${headerIndex}-${String(row.pk)}`} {...headerCellProps}>
              <Tooltip
                title={
                  disableDrag
                    ? (disableDragReason ?? 'Reordenar no está disponible ahora')
                    : dragTooltip
                }
                placement="right"
                arrow
              >
                <span>
                  <IconButton
                    size="small"
                    disabled={disableDrag}
                    aria-label={dragTooltip}
                    {...(disableDrag ? {} : attributes)}
                    {...(disableDrag ? {} : listeners)}
                    sx={{
                      cursor: disableDrag ? 'default' : isDragging ? 'grabbing' : 'grab',
                      color: 'text.disabled',
                      touchAction: 'none',
                      '&:hover': {
                        color: disableDrag ? 'text.disabled' : 'primary.main',
                        bgcolor: 'transparent',
                      },
                    }}
                  >
                    <DragIndicatorIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </TableCell>
          );
        }

        const cellProps = renderRow[id]?.cellProps ?? {};
        const { render } = renderRow[id] ?? {};
        const children = render
          ? render({ row, rows: data, index: rowIndex, indexInTable })
          : (getValueFromString(
              keyDisplay ?? String(id),
              row as unknown as Record<string, unknown>,
            )?.toString() ?? '');

        return (
          <TableCell
            {...cellProps}
            key={`${String(id)}-${headerIndex}-${rowIndex}${row.pk ?? ''}`}
          >
            {children}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

/** Tabla con reordenamiento de filas por arrastre y teclado mediante `@dnd-kit`. */
function SortableDndTable<T extends { pk: string | number }>({
  headers,
  data,
  renderRow = {} as RenderRowProps<T>,
  serverSide = false,
  isLoading = false,
  isError = false,
  onRetry,
  striped = true,
  disableDrag = false,
  disableDragReason,
  dragTooltip = 'Arrastrar para reordenar',
  totalRows,
  page = 1,
  rowsPerPage = 10,
  rowsPerPageOptions = [5, 10, 25],
  pagination = true,
  disableTopPagination = false,
  disableBottomPagination = false,
  labelRowsPerPage = 'Filas por página:',
  noRecordsElement,
  dragHandleColumn,
  onSortEnd,
  onChangeFilter,
  ...tableProps
}: SortableDndTableProps<T>): React.ReactElement {
  const reducedMotion = useReducedMotionSafe();

  const rows = React.useMemo<T[]>(
    () =>
      serverSide
        ? data
        : data.slice((page - 1) * rowsPerPage, (page - 1) * rowsPerPage + rowsPerPage),
    [serverSide, data, page, rowsPerPage],
  );

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const paginationBlock = (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
      <TablePagination
        rowsPerPageOptions={rowsPerPageOptions}
        component="div"
        count={totalRows ?? data.length}
        rowsPerPage={rowsPerPage}
        page={page - 1}
        onPageChange={(_, newPage) =>
          onChangeFilter?.({ page: newPage + 1, rowsPerPage, event: 'changePage' })
        }
        onRowsPerPageChange={(e) =>
          onChangeFilter?.({
            page: 1,
            rowsPerPage: parseInt(e.target.value, 10),
            event: 'rowsPerPage',
          })
        }
        ActionsComponent={getPaginationActions(false)}
        labelRowsPerPage={labelRowsPerPage}
      />
    </Box>
  );

  return (
    <>
      {pagination && !disableTopPagination && paginationBlock}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onSortEnd}>
        <TableContainer>
          <Table {...tableProps}>
            <TableHead>
              <TableRow
                sx={{
                  '& th': {
                    fontSize: 13,
                    padding: 2,
                    fontWeight: 700,
                    '&:first-of-type': { pl: 5 },
                    '&:last-of-type': { pr: 5 },
                  },
                }}
              >
                {headers.map(({ id, title, help, cellProps: cp = {} }, index) => (
                  <TableCell {...cp} key={`${String(id)}-${index}`}>
                    {help ? <HeaderHelp title={title} help={help} /> : title}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading &&
                Array.from({ length: rowsPerPage }).map((_, rowIdx) => (
                  <TableRow
                    key={`skeleton-${rowIdx}`}
                    component={m.tr}
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={
                      reducedMotion ? { duration: 0 } : { duration: 0.3, delay: rowIdx * 0.075 }
                    }
                  >
                    {headers.map((_, cellIdx) => (
                      <TableCell key={`skeleton-cell-${cellIdx}`}>
                        <Skeleton variant="text" width="100%" height={24} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!isLoading && isError && (
                <TableRow>
                  <TableCell align="center" colSpan={headers.length} sx={{ p: 0, border: 0 }}>
                    <TableErrorState onRetry={onRetry} />
                  </TableCell>
                </TableRow>
              )}

              {!isLoading &&
                !isError &&
                (rows.length > 0 ? (
                  <SortableContext
                    items={rows.map((r) => r.pk)}
                    strategy={verticalListSortingStrategy}
                  >
                    {rows.map((row, rowIndex) => (
                      <SortableTableRow
                        key={`sortable-row-${String(row.pk)}`}
                        row={row}
                        rowIndex={rowIndex}
                        headers={headers}
                        renderRow={renderRow}
                        data={data}
                        serverSide={serverSide}
                        page={page}
                        rowsPerPage={rowsPerPage}
                        dragHandleColumn={dragHandleColumn}
                        striped={striped}
                        disableDrag={disableDrag}
                        disableDragReason={disableDragReason}
                        dragTooltip={dragTooltip}
                        reducedMotion={reducedMotion}
                      />
                    ))}
                  </SortableContext>
                ) : (
                  <TableRow>
                    <TableCell align="center" colSpan={headers.length} sx={{ p: 0, border: 0 }}>
                      {noRecordsElement ?? <NoRecords />}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DndContext>

      {pagination && !disableBottomPagination && paginationBlock}
    </>
  );
}

export default SortableDndTable;
