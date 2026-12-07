'use client';

import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import type { TableProps } from '@mui/material/Table';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import type { TableRowProps } from '@mui/material/TableRow';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import TextField from '@mui/material/TextField';
import getValueFromString from '@tsepulvedacaroca01/react-utils/objects/getValueFromString';
import { m } from 'framer-motion';
import React from 'react';

import HeaderHelp from './HeaderHelp';
import NoRecords from './NoRecords';
import TableErrorState from './TableErrorState';
import { getPaginationActions } from './TablePaginationActions';
import type {
  AdvancedOnChangeFilterProps,
  HeaderFilterProps,
  HeaderRowProps,
  RenderRowProps,
} from './types';

const SkeletonRows = React.memo(function SkeletonRows({
  rows,
  columns,
}: {
  rows: number;
  columns: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow
          key={`skeleton-${rowIndex}`}
          component={m.tr}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: rowIndex * 0.075 }}
        >
          {Array.from({ length: columns }).map((__, cellIndex) => (
            <TableCell key={`skeleton-cell-${cellIndex}`}>
              <Skeleton variant="text" width="100%" height={24} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
});

const ACTIONS_COLUMN_IDS = ['acciones', 'actions'];
const OVERLAY_SELECTOR = '.MuiDialog-root, .MuiDrawer-root, .MuiPopover-root';
const DEFAULT_TOP_BAR_HEIGHT = 64;
const OVERFLOW_MODE_CHROME_PX = 72;

type StickyMode = 'page' | 'overflow' | 'overlay';

const stickyActionsCellSx = (isHead: boolean, showDivider: boolean) =>
  ({
    position: 'sticky',
    right: 0,
    zIndex: isHead ? 3 : 1,
    backgroundColor: isHead ? 'background.paper' : 'inherit',
    boxShadow: showDivider ? '-8px 0 8px -8px rgba(0, 0, 0, 0.25)' : 'none',
    ...(isHead
      ? {}
      : {
          '&::before, &::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            zIndex: -1,
            pointerEvents: 'none',
          },
          '&::before': { backgroundColor: 'background.paper' },
          '&::after': { backgroundColor: 'inherit' },
        }),
  }) as const;

const stickyLeadingCellSx = (isHead: boolean, left: number, showDivider: boolean) =>
  isHead
    ? {
        '&&': {
          position: 'sticky',
          left,
          zIndex: 3,
          backgroundColor: 'background.paper',
          boxShadow: showDivider ? '8px 0 8px -8px rgba(0, 0, 0, 0.25)' : 'none',
        },
      }
    : {
        position: 'sticky',
        left,
        zIndex: 1,
        backgroundColor: 'inherit',
        boxShadow: showDivider ? '8px 0 8px -8px rgba(0, 0, 0, 0.25)' : 'none',
        '&::before, &::after': {
          content: '""',
          position: 'absolute',
          inset: 0,
          zIndex: -1,
          pointerEvents: 'none',
        },
        '&::before': { backgroundColor: 'background.paper' },
        '&::after': { backgroundColor: 'inherit' },
      };

export type AdvancedTableProps<T> = TableProps & {
  headers: HeaderRowProps<T>[];
  data: T[];
  onChangeFilter?: (params: AdvancedOnChangeFilterProps<T>) => void;
  serverSide?: boolean;
  renderRow?: RenderRowProps<T>;
  getRowProps?: (params: { row: T; rows: T[]; index: number }) => TableRowProps;
  striped?: boolean;
  isLoading?: boolean;
  totalRows?: number;
  search?: string;
  page?: number;
  sort?: string;
  pagination?: boolean;
  disableTopPagination?: boolean;
  disableBottomPagination?: boolean;
  rowsPerPageOptions?: number[];
  rowsPerPage?: number;
  goToTopOnChange?: boolean;
  timeStamp?: number;
  noRecordsElement?: React.ReactNode;
  isError?: boolean;
  onRetry?: () => void;
  stickyHeader?: boolean;
  stickyActions?: boolean;
  stickyLeadingColumns?: number;
  /** Altura de la barra superior fija de la aplicación en px (por defecto `64`). */
  topBarOffset?: number;
  /** Etiqueta de paginación (por defecto `'Filas por página:'`). */
  labelRowsPerPage?: string;
  /** Etiqueta de filtros de encabezado (por defecto `'Filtrar'`). */
  filterPlaceholder?: string;
  renderExpandedRow?: (params: { row: T; rows: T[]; index: number }) => React.ReactNode;
  isRowExpanded?: (row: T) => boolean;
};

/**
 * Tabla avanzada Material UI v9 con paginación cliente/servidor, ordenamiento, filtros en encabezado,
 * filas expandibles, encabezados/columnas pegajosos y estados de carga, vacío y error integrados.
 */
function AdvancedTable<T extends { pk: string | number }>({
  headers,
  data,
  sort,
  renderRow = {} as RenderRowProps<T>,
  getRowProps = () => ({}),
  striped = true,
  serverSide = false,
  pagination = true,
  isLoading = false,
  search = '',
  page = 1,
  totalRows,
  onChangeFilter,
  disableTopPagination = false,
  disableBottomPagination = false,
  rowsPerPageOptions = [5, 10, 25],
  rowsPerPage = 10,
  goToTopOnChange = false,
  noRecordsElement,
  isError = false,
  onRetry,
  stickyHeader = true,
  stickyActions = true,
  stickyLeadingColumns = 0,
  topBarOffset = DEFAULT_TOP_BAR_HEIGHT,
  labelRowsPerPage = 'Filas por página:',
  filterPlaceholder = 'Filtrar',
  renderExpandedRow,
  isRowExpanded,
  ...props
}: AdvancedTableProps<T>): React.ReactElement {
  const renderHeader = React.useMemo<{
    [key in string | keyof T]: Exclude<HeaderRowProps<T>['render'], undefined>;
  }>(
    () =>
      headers.reduce(
        (acc, curr) => {
          if (!curr.render) return acc;

          acc[curr.id] = curr.render;

          return acc;
        },
        {} as { [key in string | keyof T]: Exclude<HeaderRowProps<T>['render'], undefined> },
      ),
    [headers],
  );

  const refTable = React.useRef<HTMLTableElement | null>(null);
  const refContainer = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number | null>(null);
  const [stickyMode, setStickyMode] = React.useState<StickyMode>('page');

  const lastHeaderId = headers.length > 0 ? String(headers[headers.length - 1].id) : '';
  const hasStickyActions = stickyActions && ACTIONS_COLUMN_IDS.includes(lastHeaderId);
  const isHeaderSticky = stickyHeader && stickyMode !== 'overlay';
  const isOverflowing = stickyMode === 'overflow';
  const needsMeasure = stickyHeader || hasStickyActions || stickyLeadingColumns > 0;
  const [leadingOffsets, setLeadingOffsets] = React.useState<number[]>([]);
  const pinnedLeading = isOverflowing ? Math.min(stickyLeadingColumns, leadingOffsets.length) : 0;
  const leadingCellSx = (isHead: boolean, index: number) =>
    index < pinnedLeading
      ? stickyLeadingCellSx(isHead, leadingOffsets[index], index === pinnedLeading - 1)
      : null;

  React.useLayoutEffect(() => {
    const container = refContainer.current;
    const table = refTable.current;

    let observer: ResizeObserver | undefined;

    if (needsMeasure && container && table && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        if (container.closest(OVERLAY_SELECTOR)) {
          setStickyMode('overlay');
        } else {
          setStickyMode(table.offsetWidth > container.clientWidth + 1 ? 'overflow' : 'page');
        }

        if (stickyLeadingColumns > 0) {
          const cells = Array.from(table.querySelectorAll<HTMLElement>('thead tr:first-of-type > th')).slice(
            0,
            stickyLeadingColumns,
          );
          const widths = cells.map((cell) => cell.getBoundingClientRect().width);
          const next = widths.map((_width, index) =>
            Math.floor(widths.slice(0, index).reduce((sum, width) => sum + width, 0)),
          );

          setLeadingOffsets((current) => (current.join() === next.join() ? current : next));
        }
      });

      observer.observe(container);
      observer.observe(table);
    }

    return () => observer?.disconnect();
  }, [needsMeasure, stickyLeadingColumns, headers.length]);

  const headerFilters = React.useMemo(() => {
    return headers.reduce((acc, curr) => {
      if (curr?.sorted) {
        acc[curr.id] = {
          active: sort?.replace('-', '') === curr.id,
          direction: sort?.includes('-') ? 'asc' : 'desc',
          sort: sort ?? '',
        };
      }

      return acc;
    }, {} as HeaderFilterProps<T>);
  }, [headers, sort]);

  const buildFilterState = React.useCallback(
    (): AdvancedOnChangeFilterProps<T> => ({
      page,
      rowsPerPage: rowsPerPage || 10,
      headerFilters,
      search,
      currentSort: Object.values(headerFilters).find((header) => header.active),
      filter: headers.reduce(
        (acc, curr) => {
          const defaultVal = curr.filterOptions?.defaultValue?.();
          if (defaultVal !== undefined && defaultVal !== null) {
            acc[String(curr.id)] = defaultVal;
          }
          return acc;
        },
        {} as Record<string, unknown>,
      ),
      event: 'search',
    }),
    [headerFilters, headers, page, rowsPerPage, search],
  );

  const [onFilterParams, setOnFilterParams] =
    React.useState<AdvancedOnChangeFilterProps<T>>(buildFilterState);

  const [prevPage, setPrevPage] = React.useState(page);
  if (page !== prevPage) {
    setPrevPage(page);
    setOnFilterParams((prev) => (prev.page === page ? prev : { ...prev, page }));
  }

  const [prevSort, setPrevSort] = React.useState(sort);
  if (sort !== prevSort) {
    setPrevSort(sort);
    setOnFilterParams((prev) => ({
      ...prev,
      headerFilters,
      currentSort: Object.values(headerFilters).find((header) => header.active),
    }));
  }

  const rows = React.useMemo<T[]>(
    () =>
      serverSide
        ? data
        : data.slice(
            (onFilterParams.page - 1) * onFilterParams.rowsPerPage,
            (onFilterParams.page - 1) * onFilterParams.rowsPerPage + onFilterParams.rowsPerPage,
          ),
    [serverSide, data, onFilterParams.page, onFilterParams.rowsPerPage],
  );

  const withHeaderFilterOptions = React.useMemo(
    () =>
      headers.some(({ filterOptions }) =>
        filterOptions?.options ? filterOptions.options.length > 0 : false,
      ),
    [headers],
  );

  const onRowsPerPageChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newRowsPerPage = parseInt(event.target.value, 10);
      const newOnFilterParams: AdvancedOnChangeFilterProps<T> = {
        ...onFilterParams,
        rowsPerPage: newRowsPerPage,
        page: 1,
        event: 'rowsPerPage',
      };

      setOnFilterParams(newOnFilterParams);
      if (onChangeFilter) onChangeFilter({ ...newOnFilterParams, search });
    },
    [onFilterParams, onChangeFilter, search],
  );

  const handleChangePage = React.useCallback(
    (_event: unknown, newPage: number) => {
      const newOnFilterParams: AdvancedOnChangeFilterProps<T> = {
        ...onFilterParams,
        page: newPage + 1,
        event: 'changePage',
        search,
      };

      setOnFilterParams(newOnFilterParams);
      if (onChangeFilter) onChangeFilter(newOnFilterParams);
    },
    [onFilterParams, onChangeFilter, search],
  );

  React.useEffect(() => {
    setHeight(isLoading ? refTable.current?.offsetHeight || 0 : null);
  }, [isLoading]);

  return (
    <>
      {pagination && !disableTopPagination && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <TablePagination
            rowsPerPageOptions={rowsPerPageOptions}
            component="div"
            count={totalRows ?? data.length}
            rowsPerPage={onFilterParams.rowsPerPage}
            page={onFilterParams.page - 1}
            onPageChange={handleChangePage}
            onRowsPerPageChange={onRowsPerPageChange}
            ActionsComponent={getPaginationActions(goToTopOnChange)}
            labelRowsPerPage={labelRowsPerPage}
          />
        </Box>
      )}
      <TableContainer
        ref={refContainer}
        sx={
          isHeaderSticky
            ? isOverflowing
              ? {
                  overflowX: 'auto',
                  overflowY: 'auto',
                  maxHeight: `calc(100dvh - ${topBarOffset + OVERFLOW_MODE_CHROME_PX}px)`,
                }
              : { overflow: 'visible' }
            : undefined
        }
      >
        <Table
          ref={refTable}
          {...props}
          sx={[
            {
              ...(isHeaderSticky || hasStickyActions || stickyLeadingColumns > 0
                ? { borderCollapse: 'separate', borderSpacing: 0 }
                : {}),
              ...(goToTopOnChange && height ? { minHeight: height } : {}),
            },
            ...(Array.isArray(props.sx) ? props.sx : [props.sx ?? {}]),
          ]}
        >
          <TableHead>
            <TableRow
              sx={{
                '& th': {
                  ...(isHeaderSticky
                    ? {
                        position: 'sticky' as const,
                        top: isOverflowing ? 0 : topBarOffset,
                        zIndex: 2,
                        backgroundColor: 'background.paper',
                      }
                    : {}),
                  fontSize: 13,
                  padding: 2,
                  fontWeight: 700,
                  '&:first-of-type': { pl: 5 },
                  '&:last-of-type': { pr: 5 },
                },
              }}
            >
              {headers.map((header, index) => {
                const { sorted, cellProps = {}, id, onClick } = header;
                const Sorted = sorted ? TableSortLabel : React.Fragment;
                const currentHeaderFilter = onFilterParams.headerFilters[id];
                const children = renderHeader[id]
                  ? renderHeader[id]({ row: header, rows: headers, index })
                  : header.help
                    ? <HeaderHelp title={header.title} help={header.help} />
                    : header.title;
                const sortedProps = !sorted
                  ? {}
                  : {
                      ...currentHeaderFilter,
                      direction: currentHeaderFilter?.direction || ('asc' as const),
                      onClick: () => {
                        if (!sorted || !currentHeaderFilter) return;
                        const newDirection: 'asc' | 'desc' =
                          currentHeaderFilter.direction === 'asc' ? 'desc' : 'asc';

                        const nextFilters = { ...onFilterParams.headerFilters };
                        Object.keys(nextFilters).forEach((key) => {
                          nextFilters[key as keyof T] = {
                            active: key === String(id),
                            direction: key === String(id) ? newDirection : 'desc',
                            sort:
                              key === String(id)
                                ? `${newDirection === 'asc' ? '-' : ''}${String(id)}`
                                : '',
                          };
                        });

                        if (onClick) {
                          onClick({ direction: newDirection, header, headers, index });
                        }

                        const newOnFilterParams: AdvancedOnChangeFilterProps<T> = {
                          ...onFilterParams,
                          headerFilters: nextFilters,
                          page: 1,
                          event: 'columnOrder',
                          currentSort: nextFilters[id],
                          search,
                        };

                        setOnFilterParams(newOnFilterParams);
                        if (onChangeFilter) onChangeFilter(newOnFilterParams);
                      },
                    };

                const isStickyActionsHeader = hasStickyActions && index === headers.length - 1;
                const stickySx = isStickyActionsHeader
                  ? stickyActionsCellSx(true, isOverflowing)
                  : leadingCellSx(true, index);

                return (
                  <TableCell
                    {...cellProps}
                    key={`${String(id)}-${index}`}
                    sx={
                      stickySx
                        ? [
                            stickySx,
                            ...(Array.isArray(cellProps.sx) ? cellProps.sx : [cellProps.sx ?? {}]),
                          ]
                        : cellProps.sx
                    }
                  >
                    <Sorted {...sortedProps}>{children}</Sorted>
                  </TableCell>
                );
              })}
            </TableRow>
            {withHeaderFilterOptions && (
              <TableRow sx={{ '& th': { fontSize: 13, padding: 2 } }}>
                {headers.map(({ id, filterOptions }, index) => {
                  const options = filterOptions?.options || [];
                  const optionsReducer = options.reduce(
                    (acc, curr) => {
                      acc[String(curr.value)] = curr;

                      return acc;
                    },
                    {} as Record<string, { title: string; value: unknown }>,
                  );

                  return (
                    <TableCell key={`header-filter-options-${index}`}>
                      {options.length > 0 ? (
                        <Autocomplete<unknown>
                          key={`autocomplete-${String(filterOptions?.defaultValue?.())}-${index}`}
                          defaultValue={filterOptions?.defaultValue?.() ?? null}
                          options={options.map(({ value }) => value)}
                          getOptionLabel={(option) => optionsReducer[String(option)]?.title ?? ''}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label={filterPlaceholder}
                              variant="outlined"
                            />
                          )}
                          onChange={(_event, value) => {
                            const filter = { ...onFilterParams.filter };

                            if (!value) {
                              delete filter[String(id)];
                            } else {
                              filter[String(id)] = value;
                            }

                            const newOnFilterParams: AdvancedOnChangeFilterProps<T> = {
                              ...onFilterParams,
                              page: 1,
                              event: 'headerFilter',
                              filter,
                            };

                            setOnFilterParams(newOnFilterParams);
                            if (onChangeFilter) onChangeFilter(newOnFilterParams);
                          }}
                          {...(filterOptions?.autoCompleteProps ?? {})}
                        />
                      ) : (
                        <Divider sx={{ height: 28, mb: 3 }} />
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            )}
          </TableHead>
          <TableBody>
            {isLoading && <SkeletonRows rows={rowsPerPage} columns={headers.length} />}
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
                <>
                  {rows.map((row, rowIndex) => {
                    const indexInTable = serverSide
                      ? rowIndex
                      : (onFilterParams.page - 1) * onFilterParams.rowsPerPage + rowIndex;
                    const cells = headers.map(({ id, keyDisplay }, headerIndex) => {
                      const cellProps = renderRow[id]?.cellProps || {};
                      const { render } = renderRow[id] || {};
                      const children = render
                        ? render({ row, rows: data, index: rowIndex, indexInTable })
                        : (getValueFromString(
                            keyDisplay ?? String(id),
                            row as unknown as Record<string, unknown>,
                          )?.toString() ?? '');

                      const isStickyActionsCell =
                        hasStickyActions && headerIndex === headers.length - 1;
                      const stickySx = isStickyActionsCell
                        ? stickyActionsCellSx(false, isOverflowing)
                        : leadingCellSx(false, headerIndex);

                      return (
                        <TableCell
                          {...cellProps}
                          key={`${String(id)}-${headerIndex}-${rowIndex}${row.pk ?? ''}`}
                          sx={
                            stickySx
                              ? [
                                  stickySx,
                                  ...(Array.isArray(cellProps.sx)
                                    ? cellProps.sx
                                    : [cellProps.sx ?? {}]),
                                ]
                              : cellProps.sx
                          }
                        >
                          {children}
                        </TableCell>
                      );
                    });

                    const rowProps = getRowProps({ row, rows: data, index: rowIndex });

                    return (
                      <React.Fragment key={`row-fragment-${rowIndex}-${row.pk ?? ''}`}>
                        <TableRow
                          key={`row-${rowIndex}-${rowIndex + 1}${row.pk ?? ''}`}
                          component={m.tr}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.3, delay: rowIndex * 0.075 }}
                          {...rowProps}
                          sx={[
                            striped && rowIndex % 2 === 1 ? { bgcolor: 'action.hover' } : {},
                            ...(Array.isArray(rowProps.sx) ? rowProps.sx : [rowProps.sx ?? {}]),
                          ]}
                        >
                          {cells}
                        </TableRow>

                        {renderExpandedRow && (
                          <TableRow
                            sx={{
                              '& > td': {
                                p: 0,
                                border: isRowExpanded?.(row) ? undefined : 0,
                              },
                            }}
                          >
                            <TableCell colSpan={headers.length}>
                              <Collapse
                                in={isRowExpanded ? isRowExpanded(row) : false}
                                timeout={220}
                                unmountOnExit
                              >
                                {renderExpandedRow({ row, rows: data, index: rowIndex })}
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })}
                </>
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
      {pagination && !disableBottomPagination && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <TablePagination
            rowsPerPageOptions={rowsPerPageOptions}
            component="div"
            count={totalRows ?? data.length}
            rowsPerPage={onFilterParams.rowsPerPage}
            page={onFilterParams.page - 1}
            onPageChange={handleChangePage}
            onRowsPerPageChange={onRowsPerPageChange}
            ActionsComponent={getPaginationActions(goToTopOnChange)}
            labelRowsPerPage={labelRowsPerPage}
          />
        </Box>
      )}
    </>
  );
}

export default AdvancedTable;
