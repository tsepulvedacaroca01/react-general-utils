'use client';

import type { TextFieldProps } from '@mui/material/TextField';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import useFormikField from './useFormikField';

type TextChangeHandler = NonNullable<TextFieldProps['onChange']>;

export type UseFormikTextFieldOptions = {
  id: string;
  name?: string;
  value?: unknown;
  onChange?: TextChangeHandler;
  helperText?: string;
  slotProps?: TextFieldProps['slotProps'];
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  displayCurrentLength?: boolean;
  translator?: ErrorTranslator;
  formatLength?: (current: number, max: number) => string;
};

const defaultFormatLength = (current: number, max: number) => `${current} caracteres de ${max}`;

/** Hook compartido por `TextField`, `TextNumberField` y `TextMaskField`. */
function useFormikTextField({
  id,
  name,
  value,
  onChange,
  helperText,
  slotProps,
  withFormik = true,
  keepOnChangeFormik = false,
  disableScrollError = false,
  displayCurrentLength = false,
  translator,
  formatLength = defaultFormatLength,
}: UseFormikTextFieldOptions) {
  const htmlInput = slotProps?.htmlInput as Record<string, unknown> | undefined;
  const minLength = htmlInput?.minLength;
  const maxLength = htmlInput?.maxLength as number | undefined;

  const interpolation = React.useMemo<Record<string, unknown>>(
    () => ({ minLength, maxLength }),
    [minLength, maxLength],
  );

  const {
    ref,
    fieldName,
    error,
    currentValue,
    currentHelperText: baseHelperText,
    clearStatusError,
    handleChange,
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

  let currentHelperText = baseHelperText;

  if (!error) {
    currentHelperText =
      displayCurrentLength && (maxLength || 0) > 0
        ? formatLength(typeof currentValue === 'string' ? currentValue.length : 0, maxLength!)
        : helperText;
  }

  const handleFormikChange = React.useCallback<TextChangeHandler>(
    (e) => {
      clearStatusError();
      if (onChange) {
        onChange(e);
        if (!keepOnChangeFormik) return;
      }
      handleChange?.(e);
    },
    [clearStatusError, onChange, keepOnChangeFormik, handleChange],
  );

  return {
    ref,
    fieldName,
    error,
    value: currentValue,
    helperText: currentHelperText,
    onChange: withFormik ? handleFormikChange : onChange,
  };
}

export default useFormikTextField;
