'use client';

import type { CheckboxProps as MUICheckboxProps } from '@mui/material/Checkbox';
import MUICheckbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import type { FormControlLabelProps } from '@mui/material/FormControlLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import useFormikField from './useFormikField';

export type CheckboxProps = MUICheckboxProps & {
  id: string;
  label?: string | React.ReactElement;
  helperText?: string;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  translator?: ErrorTranslator;
  labelProps?: Omit<FormControlLabelProps, 'control' | 'label'>;
};

const MemoCheckbox = React.memo(MUICheckbox) as typeof MUICheckbox;

/** Checkbox MUI memoizado con soporte opcional de Formik y `helperText`. */
function Checkbox({
  id,
  name,
  label,
  helperText,
  labelProps,
  checked,
  onChange,
  withFormik = true,
  keepOnChangeFormik = false,
  disableScrollError = false,
  translator,
  ...props
}: CheckboxProps) {
  const { ref, error, currentValue, currentHelperText, clearStatusError, handleChange } =
    useFormikField({
      id,
      name,
      withFormik,
      disableScrollError,
      valueProp: checked,
      helperText,
      translator,
    });

  const handleCheckboxChange = React.useCallback<NonNullable<MUICheckboxProps['onChange']>>(
    (e, isChecked) => {
      clearStatusError();
      if (onChange) {
        onChange(e, isChecked);
        if (!keepOnChangeFormik) return;
      }

      handleChange?.(e);
    },
    [clearStatusError, onChange, keepOnChangeFormik, handleChange],
  );

  return (
    <FormControl ref={ref}>
      <FormControlLabel
        {...labelProps}
        label={label}
        control={
          <MemoCheckbox
            slotProps={{ input: { 'aria-label': 'controlled' } }}
            {...props}
            id={id}
            checked={Boolean(currentValue)}
            onChange={!withFormik ? onChange : handleCheckboxChange}
          />
        }
      />
      <FormHelperText id={`${id}-helper-text`} error={error}>
        {currentHelperText}
      </FormHelperText>
    </FormControl>
  );
}

export default Checkbox;
