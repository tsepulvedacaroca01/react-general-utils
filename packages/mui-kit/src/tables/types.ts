import type { AutocompleteProps } from '@mui/material/Autocomplete';
import type { TableCellProps } from '@mui/material/TableCell';
import type React from 'react';

export type SortTypes = {
  active: boolean;
  direction: 'asc' | 'desc';
  sort: string;
};

export type HeaderFilterProps<T> = {
  [key in string | keyof T]: SortTypes;
};

export type FilterProps = {
  [key: string]: unknown;
};

export type AdvancedOnChangeFilterProps<T> = {
  search: string;
  page: number;
  rowsPerPage: number;
  headerFilters: HeaderFilterProps<T>;
  currentSort?: SortTypes;
  filter: FilterProps;
  event: 'rowsPerPage' | 'changePage' | 'columnOrder' | 'search' | 'cleanFilter' | 'headerFilter';
};

export type CustomOnChangeFilterProps = {
  search: string;
  page: number;
  rowsPerPage: number;
  currentSort?: SortTypes;
  filter: FilterProps;
  event: 'rowsPerPage' | 'changePage' | 'columnOrder' | 'search' | 'cleanFilter';
};

export type HeaderRowProps<T> = {
  id: string | keyof T;
  keyDisplay?: string;
  title: string;
  /** Agrega un ícono «?» junto al título con explicación en tooltip. */
  help?: string;
  filterOptions?: {
    defaultValue?: () => unknown;
    options?: {
      title: string;
      value: unknown;
    }[];
    autoCompleteProps?: Omit<
      AutocompleteProps<unknown, false, false, false>,
      'key' | 'defaultValue' | 'options' | 'getOptionLabel' | 'renderInput'
    >;
  };
  cellProps?: TableCellProps;
  sorted?: boolean;
  onClick?: (params: {
    direction: 'asc' | 'desc';
    header: HeaderRowProps<T>;
    headers: HeaderRowProps<T>[];
    index: number;
  }) => void;
  render?: (params: {
    row: HeaderRowProps<T>;
    rows: HeaderRowProps<T>[];
    index: number;
  }) => React.ReactElement | string;
};

export type OnChangeSelectedProps = {
  selected: (number | string)[];
  event: 'insert' | 'remove';
};

export type RenderRowProps<T> = {
  [key in string | keyof T]: {
    cellProps?: TableCellProps;
    render: (params: {
      row: T;
      rows: T[];
      index: number;
      indexInTable: number;
    }) => React.ReactElement | React.ReactElement[] | string | undefined | number | boolean;
  };
};

/**
 * Estilo `sx` para la columna principal elástica de una tabla (nombre/título): toma el ancho
 * sobrante y cede espacio hasta ~9 caracteres + padding antes de activar scroll horizontal.
 */
export const NAME_CELL_SX = {
  width: '100%',
  minWidth: 'calc(9ch + 32px)',
  maxWidth: 0,
} as const;
