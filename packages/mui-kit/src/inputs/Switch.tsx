'use client';

import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import type { SwitchProps as MUISwitchProps } from '@mui/material/Switch';
import MUISwitch from '@mui/material/Switch';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import useFormikField from './useFormikField';

export type SwitchProps = MUISwitchProps & {
  id: string;
  helperText?: string;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  translator?: ErrorTranslator;
};

const MemoSwitch = React.memo(MUISwitch) as typeof MUISwitch;

/** Interruptor MUI memoizado con soporte opcional de Formik y `helperText`. */
export default function Switch({
  id,
  name,
  helperText,
  checked,
  onChange,
  withFormik = true,
  keepOnChangeFormik = false,
  disableScrollError = false,
  translator,
  ...props
}: SwitchProps): React.ReactElement {
  const {
    ref,
    fieldName,
    error,
    currentValue,
    currentHelperText,
    clearStatusError,
    handleChange,
  } = useFormikField({
    id,
    name,
    withFormik,
    disableScrollError,
    valueProp: checked,
    helperText,
    translator,
  });

  const handleSwitchChange = React.useCallback<NonNullable<MUISwitchProps['onChange']>>(
    (e, value) => {
      clearStatusError();
      if (onChange) {
        onChange(e, value);
        if (!keepOnChangeFormik) return;
      }

      handleChange?.(e);
    },
    [clearStatusError, onChange, keepOnChangeFormik, handleChange],
  );

  return (
    <FormControl fullWidth variant="outlined" ref={ref}>
      <MemoSwitch
        {...props}
        id={id}
        name={fieldName}
        checked={Boolean(currentValue)}
        onChange={!withFormik ? onChange : handleSwitchChange}
      />
      <FormHelperText id={`${id}-helper-text`} error={error}>
        {currentHelperText}
      </FormHelperText>
    </FormControl>
  );
}
