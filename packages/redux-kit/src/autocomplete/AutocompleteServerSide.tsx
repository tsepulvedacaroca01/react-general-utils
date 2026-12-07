'use client';

import type {
  AutocompleteChangeDetails,
  AutocompleteChangeReason,
  AutocompleteProps as MuiAutocompleteProps,
  AutocompleteValue,
} from '@mui/material/Autocomplete';
import Autocomplete from '@mui/material/Autocomplete';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import type { InfiniteData } from '@reduxjs/toolkit/query';
import { FormikContext, type FormikContextType } from 'formik';
import React from 'react';

import type { ParamsFilterType } from '../api/types/requests';
import type { PaginationOrderType, PaginationType } from '../api/types/responses';

export type AutoCompleteDataType<T> = {
  results: T[];
  results_reduce: Record<string | number, T>;
  order: (string | number)[];
};

export type InfiniteQueryResultLike<T extends { pk: string | number }> = {
  data?: InfiniteData<PaginationOrderType<T, string | number> | PaginationType<T, string | number>, number>;
  isFetching: boolean;
  fulfilledTimeStamp?: number;
  fetchNextPage: () => unknown;
};

export type UseInfiniteQueryHook<T extends { pk: string | number }> = (
  arg: ParamsFilterType<T>,
) => InfiniteQueryResultLike<T>;

export type AutocompleteServerSideProps<
  T extends { pk: string | number },
  Value = string | number,
  Multiple extends boolean | undefined = false,
  DisableClearable extends boolean | undefined = false,
  FreeSolo extends boolean | undefined = false,
> = {
  id: string;
  name?: string;
  label?: React.ReactNode;
  placeholder?: string;
  helperText?: React.ReactNode;
  error?: boolean;
  required?: boolean;
  loadingMoreLabel?: string;
  filter?: ParamsFilterType<T>;
  getOptions: (data: AutoCompleteDataType<T> | undefined) => ReadonlyArray<Value>;
  getOptionLabel: (option: Value, data: AutoCompleteDataType<T> | undefined) => string;
  debounceTime?: number;
  dataOnChange?: (data: AutoCompleteDataType<T> | undefined) => void;
  useGetInfiniteQuery: UseInfiniteQueryHook<T>;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  onChange?: (
    event: React.SyntheticEvent,
    value: AutocompleteValue<Value, Multiple, DisableClearable, FreeSolo>,
    reason: AutocompleteChangeReason,
    details?: AutocompleteChangeDetails<Value>,
    valueData?: T | undefined,
    data?: AutoCompleteDataType<T> | undefined,
  ) => void;
} & Omit<
  MuiAutocompleteProps<Value, Multiple, DisableClearable, FreeSolo>,
  | 'options'
  | 'getOptionLabel'
  | 'isOptionEqualToValue'
  | 'onChange'
  | 'renderInput'
  | 'onKeyUp'
> & {
  renderInput?: MuiAutocompleteProps<Value, Multiple, DisableClearable, FreeSolo>['renderInput'];
};

const EMPTY_DATA: AutoCompleteDataType<never> = {
  results: [],
  results_reduce: {},
  order: [],
};

const LOADING_SENTINEL = '__redux_kit_loading_more__';

function getNestedValue(path: string, source: Record<string, unknown> | undefined | null): unknown {
  if (!source) return undefined;
  let current: unknown = source;
  for (const key of path.split('.')) {
    if (current === null || current === undefined || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

function flattenPages<T extends { pk: string | number }>(
  pages: (PaginationOrderType<T, string | number> | PaginationType<T, string | number>)[],
  initSelected: T | undefined,
): AutoCompleteDataType<T> {
  const results: T[] = [];
  const resultsReduce: Record<string | number, T> = {};
  const order: (string | number)[] = [];

  if (initSelected && !resultsReduce[initSelected.pk]) {
    results.push(initSelected);
    resultsReduce[initSelected.pk] = initSelected;
    order.push(initSelected.pk);
  }

  for (const page of pages) {
    for (const item of page.results) {
      if (!resultsReduce[item.pk]) {
        results.push(item);
        resultsReduce[item.pk] = item;
      }
    }

    const pageOrder = 'order' in page && Array.isArray(page.order)
      ? page.order
      : page.results.map((item) => item.pk);

    for (const pk of pageOrder) {
      if (resultsReduce[pk] && !order.includes(pk)) {
        order.push(pk);
      }
    }
  }

  return { results, results_reduce: resultsReduce, order };
}

/**
 * Autocomplete genérico conectado a queries infinitas de RTK Query con búsqueda debounced,
 * paginación automática al llegar al final de la lista e integración opcional con Formik.
 */
export function AutocompleteServerSide<
  T extends { pk: string | number },
  Value = string | number,
  Multiple extends boolean | undefined = false,
  DisableClearable extends boolean | undefined = false,
  FreeSolo extends boolean | undefined = false,
>({
  id,
  name,
  label,
  placeholder,
  helperText,
  error,
  required,
  loading,
  loadingMoreLabel = 'Cargando más resultados...',
  filter,
  getOptions,
  getOptionLabel,
  useGetInfiniteQuery,
  debounceTime = 500,
  onChange,
  dataOnChange,
  withFormik = false,
  keepOnChangeFormik = true,
  renderInput,
  slotProps,
  ...props
}: AutocompleteServerSideProps<
  T,
  Value,
  Multiple,
  DisableClearable,
  FreeSolo
>): React.ReactElement {
  const formik = React.useContext(
    FormikContext as React.Context<FormikContextType<Record<string, unknown>> | undefined>,
  );

  const debounceTimerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const scrollTimerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const fieldName = name || id;
  const fieldValue = withFormik && formik ? getNestedValue(fieldName, formik.values) : props.value;

  const initialObjectQuery =
    fieldValue === 0 || fieldValue === '0' || fieldValue == null || fieldValue === ''
      ? undefined
      : (fieldValue as string | number);

  const [currentFilter, setCurrentFilter] = React.useState<ParamsFilterType<T>>({
    page: 1,
    object_query: initialObjectQuery,
    ...filter,
  });

  const [valueSelected, setValueSelected] = React.useState<T | undefined>(undefined);

  const {
    data,
    isFetching: isFetchingData,
    fulfilledTimeStamp,
    fetchNextPage,
  } = useGetInfiniteQuery(currentFilter);

  const dataReduce = React.useMemo<AutoCompleteDataType<T>>(() => {
    if (!data?.pages?.length) return EMPTY_DATA as AutoCompleteDataType<T>;
    const initSelected = valueSelected ?? data.pages[0]?.object_query;
    return flattenPages(data.pages, initSelected);
  }, [data, valueSelected]);

  const options = React.useMemo(() => {
    const base = getOptions(dataReduce);
    if (!isFetchingData) return base;
    return [...base, LOADING_SENTINEL as unknown as Value];
  }, [dataReduce, getOptions, isFetchingData]);

  const fetchScrollData = React.useCallback(() => {
    if (!data?.pages?.length || isFetchingData) return;

    const lastPage = data.pages[data.pages.length - 1];
    if (!lastPage || lastPage.num_pages <= lastPage.page) return;

    void fetchNextPage();
  }, [data, fetchNextPage, isFetchingData]);

  const checkNeedsMoreItems = React.useCallback(() => {
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);

    scrollTimerRef.current = setTimeout(() => {
      if (typeof document === 'undefined' || isFetchingData) return;
      const listBox = document.getElementById(`${id}-listbox`);
      if (!listBox) return;

      if (listBox.scrollHeight <= listBox.clientHeight) {
        fetchScrollData();
      }
    }, 100);
  }, [fetchScrollData, id, isFetchingData]);

  React.useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    dataOnChange?.(dataReduce);
    checkNeedsMoreItems();
  }, [dataOnChange, dataReduce, checkNeedsMoreItems, fulfilledTimeStamp]);

  const setFieldValue = formik?.setFieldValue;

  const handleGetOptionLabel = React.useCallback(
    (option: Value | string) => {
      if (option === LOADING_SENTINEL) return loadingMoreLabel;
      return getOptionLabel(option as Value, dataReduce);
    },
    [getOptionLabel, dataReduce, loadingMoreLabel],
  );

  const handleChange = React.useCallback(
    (
      event: React.SyntheticEvent,
      value: AutocompleteValue<Value, Multiple, DisableClearable, FreeSolo>,
      reason: AutocompleteChangeReason,
      details?: AutocompleteChangeDetails<Value>,
    ) => {
      const lookupKey =
        typeof value === 'string' || typeof value === 'number' ? value : undefined;
      const matched = lookupKey !== undefined ? dataReduce.results_reduce[lookupKey] : undefined;

      onChange?.(event, value, reason, details, matched, dataReduce);
      setValueSelected(matched);

      if (withFormik && keepOnChangeFormik) {
        void setFieldValue?.(fieldName, value);
      }
    },
    [onChange, dataReduce, withFormik, keepOnChangeFormik, setFieldValue, fieldName],
  );

  const handleInputChange = React.useCallback(
    (
      event: React.SyntheticEvent,
      newInputValue: string,
      reason: 'input' | 'reset' | 'clear' | 'blur' | 'selectOption' | 'removeOption',
    ) => {
      props.onInputChange?.(event, newInputValue, reason);
      if (reason !== 'input' && reason !== 'clear') return;

      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        setCurrentFilter((prev) => ({
          ...prev,
          ...filter,
          page: 1,
          search: newInputValue,
        }));
      }, debounceTime);
    },
    [debounceTime, filter, props],
  );

  const handleListboxScroll = React.useCallback(
    (event: React.UIEvent<HTMLUListElement>) => {
      const listboxNode = event.currentTarget;
      const nearBottom =
        listboxNode.scrollTop + listboxNode.clientHeight >= listboxNode.scrollHeight - 24;
      if (nearBottom) {
        fetchScrollData();
      }
    },
    [fetchScrollData],
  );

  const resolvedValue =
    withFormik && formik && props.value === undefined
      ? ((fieldValue ?? (props.multiple ? [] : null)) as AutocompleteValue<
          Value,
          Multiple,
          DisableClearable,
          FreeSolo
        >)
      : props.value;

  const isLoading = Boolean(isFetchingData || loading);

  return (
    <Autocomplete<Value, Multiple, DisableClearable, FreeSolo>
      {...props}
      id={id}
      value={resolvedValue}
      loading={isLoading}
      options={options}
      getOptionLabel={handleGetOptionLabel}
      isOptionEqualToValue={(option, value) => option === value}
      getOptionDisabled={(option) =>
        (option as unknown) === LOADING_SENTINEL || Boolean(props.getOptionDisabled?.(option))
      }
      onChange={handleChange}
      onInputChange={handleInputChange}
      onOpen={(event) => {
        props.onOpen?.(event);
        checkNeedsMoreItems();
      }}
      slotProps={{
        ...slotProps,
        listbox: {
          ...(typeof slotProps?.listbox === 'object' ? slotProps.listbox : {}),
          onScroll: handleListboxScroll,
        },
      }}
      renderInput={
        renderInput ??
        ((params) => (
          <TextField
            {...params}
            name={fieldName}
            label={label}
            placeholder={placeholder}
            helperText={helperText}
            error={error}
            required={required}
            slotProps={{
              ...params.slotProps,
              input: {
                ...params.slotProps.input,
                endAdornment: (
                  <>
                    {isLoading ? <CircularProgress color="inherit" size={18} /> : null}
                    {params.slotProps.input.endAdornment}
                  </>
                ),
              },
            }}
          />
        ))
      }
    />
  );
}

export default AutocompleteServerSide;
