'use client';

import type { AutocompleteProps as MUIAutocompleteProps } from '@mui/material/Autocomplete';
import MUIAutocomplete from '@mui/material/Autocomplete';
import type { TextFieldProps } from '@mui/material/TextField';
import TextField from '@mui/material/TextField';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import useFormikField from './useFormikField';

export type AutocompleteProps<
  T,
  Multiple extends boolean | undefined,
  DisableClearable extends boolean | undefined,
  FreeSolo extends boolean | undefined,
> = Omit<MUIAutocompleteProps<T, Multiple, DisableClearable, FreeSolo>, 'renderInput'> & {
  id: string;
  name?: string;
  label?: string;
  helperText?: string;
  error?: boolean;
  placeholder?: string;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  translator?: ErrorTranslator;
  textFieldProps?: TextFieldProps;
  minSelected?: number;
  maxSelected?: number;
  onEndScroll?: (e: React.SyntheticEvent) => void;
  renderInput?: MUIAutocompleteProps<T, Multiple, DisableClearable, FreeSolo>['renderInput'];
};

const MemoAutocomplete = React.memo(MUIAutocomplete) as typeof MUIAutocomplete;

/** Autocomplete MUI v9 memoizado con soporte Formik, scroll infinito y textos en español por defecto. */
function Autocomplete<
  T,
  Multiple extends boolean | undefined = false,
  DisableClearable extends boolean | undefined = false,
  FreeSolo extends boolean | undefined = false,
>({
  id,
  name,
  label,
  value,
  helperText,
  error: withError = false,
  placeholder,
  textFieldProps,
  onChange,
  minSelected,
  maxSelected,
  clearText = 'Limpiar',
  closeText = 'Cerrar',
  loadingText = 'Cargando…',
  noOptionsText = 'Sin opciones',
  withFormik = true,
  keepOnChangeFormik = false,
  disableScrollError = false,
  disableClearable = true as DisableClearable,
  translator,
  onEndScroll,
  ...props
}: AutocompleteProps<T, Multiple, DisableClearable, FreeSolo>): React.ReactElement {
  const interpolation = React.useMemo<Record<string, unknown>>(
    () => ({ minSelected, maxSelected }),
    [minSelected, maxSelected],
  );

  const {
    ref,
    fieldName,
    error,
    currentValue,
    currentHelperText,
    clearStatusError,
    setFieldValue,
  } = useFormikField({
    id,
    name,
    withFormik,
    disableScrollError,
    interpolation,
    valueProp: value,
    helperText,
    translator,
  });

  const handleChange = React.useCallback<NonNullable<typeof onChange>>(
    (e, val, reason, details) => {
      clearStatusError();
      if (onChange) {
        onChange(e, val, reason, details);
        if (!keepOnChangeFormik) return;
      }
      setFieldValue?.(fieldName, val);
    },
    [clearStatusError, onChange, keepOnChangeFormik, setFieldValue, fieldName],
  );

  const consumerSlotProps = props.slotProps;

  const slotProps = React.useMemo(() => {
    const existingListbox = (consumerSlotProps?.listbox ?? {}) as Record<string, unknown>;
    const existingOnScroll = existingListbox.onScroll as
      | ((event: React.SyntheticEvent) => void)
      | undefined;

    return {
      ...consumerSlotProps,
      listbox: {
        ...existingListbox,
        onScroll: (event: React.SyntheticEvent) => {
          existingOnScroll?.(event);

          if (onEndScroll) {
            const { scrollTop, clientHeight, scrollHeight } = event.currentTarget as HTMLElement;
            if (scrollTop + clientHeight >= scrollHeight - 100) onEndScroll(event);
          }
        },
      },
    };
  }, [consumerSlotProps, onEndScroll]);

  const renderInput = React.useCallback<
    NonNullable<MUIAutocompleteProps<T, Multiple, DisableClearable, FreeSolo>['renderInput']>
  >(
    (params) => {
      const { slotProps: textFieldSlotProps, ...restTextFieldProps } = textFieldProps ?? {};
      const consumerInput = (textFieldSlotProps?.input ?? {}) as Record<string, unknown>;

      return (
        <TextField
          variant="outlined"
          name={fieldName}
          label={label}
          placeholder={placeholder}
          error={withError || error}
          helperText={currentHelperText}
          {...params}
          {...restTextFieldProps}
          slotProps={{
            ...params.slotProps,
            ...textFieldSlotProps,
            input: {
              ...params.slotProps.input,
              ...consumerInput,
              startAdornment: (
                <>
                  {consumerInput.startAdornment as React.ReactNode}
                  {params.slotProps.input.startAdornment}
                </>
              ),
            },
          }}
        />
      );
    },
    [textFieldProps, fieldName, label, placeholder, withError, error, currentHelperText],
  );

  return (
    <MemoAutocomplete<T, Multiple, DisableClearable, FreeSolo>
      {...props}
      ref={ref}
      disableClearable={disableClearable}
      clearText={clearText}
      closeText={closeText}
      loadingText={loadingText}
      noOptionsText={noOptionsText}
      value={
        currentValue as MUIAutocompleteProps<T, Multiple, DisableClearable, FreeSolo>['value']
      }
      onChange={!withFormik ? onChange : handleChange}
      slotProps={slotProps}
      renderInput={props.renderInput ?? renderInput}
    />
  );
}

export default Autocomplete;
