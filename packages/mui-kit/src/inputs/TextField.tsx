'use client';

import type { TextFieldProps } from '@mui/material/TextField';
import MUITextField from '@mui/material/TextField';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import useFormikTextField from './useFormikTextField';

export type InputProps = TextFieldProps & {
  id: string;
  helperText?: string;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  displayCurrentLength?: boolean;
  translator?: ErrorTranslator;
};

const MemoTextField = React.memo(MUITextField) as typeof MUITextField;

/** Campo de texto MUI memoizado e integrado opcionalmente con Formik. */
function TextField({
  id,
  name,
  label,
  value,
  onChange,
  helperText,
  type = 'text',
  withFormik = true,
  keepOnChangeFormik = false,
  disableScrollError = false,
  displayCurrentLength = false,
  translator,
  slotProps,
  error: errorProp,
  ...props
}: InputProps) {
  const {
    ref,
    fieldName,
    error,
    value: currentValue,
    helperText: currentHelperText,
    onChange: currentOnChange,
  } = useFormikTextField({
    id,
    name,
    value,
    onChange,
    helperText,
    slotProps,
    withFormik,
    keepOnChangeFormik,
    disableScrollError,
    displayCurrentLength,
    translator,
  });

  return (
    <MemoTextField
      {...props}
      ref={ref}
      id={id}
      label={label}
      name={fieldName}
      type={type}
      error={error || Boolean(errorProp)}
      value={currentValue}
      slotProps={slotProps}
      onChange={currentOnChange}
      helperText={currentHelperText}
    />
  );
}

export default TextField;
