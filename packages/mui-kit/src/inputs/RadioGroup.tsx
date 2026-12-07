'use client';

import FormControl from '@mui/material/FormControl';
import type { FormControlLabelProps } from '@mui/material/FormControlLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import type { RadioGroupProps as MUIRadioGroupProps } from '@mui/material/RadioGroup';
import MUIRadioGroup from '@mui/material/RadioGroup';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import useFormikField from './useFormikField';

export type RadioGroupProps<T> = MUIRadioGroupProps & {
  id: string;
  label: string;
  helperText?: string;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  translator?: ErrorTranslator;
  options: T[];
  getOptionLabel: (option: T) => string;
  getOptionValue: (option: T) => string;
  formControlLabelProps?: Omit<FormControlLabelProps, 'control' | 'label' | 'value'>;
};

const MemoRadioGroup = React.memo(MUIRadioGroup) as typeof MUIRadioGroup;
const NO_LABEL_PROPS = {};

/** Grupo de botones de radio MUI memoizado e integrado opcionalmente con Formik. */
function RadioGroup<T>({
  id,
  name,
  label,
  helperText,
  value,
  options,
  onChange,
  getOptionLabel,
  getOptionValue,
  formControlLabelProps = NO_LABEL_PROPS,
  withFormik = true,
  keepOnChangeFormik = false,
  disableScrollError = false,
  translator,
  ...props
}: RadioGroupProps<T>) {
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
    valueProp: value,
    helperText,
    translator,
  });

  const handleGroupChange = React.useCallback<NonNullable<MUIRadioGroupProps['onChange']>>(
    (e, val) => {
      clearStatusError();
      if (onChange) {
        onChange(e, val);
        if (!keepOnChangeFormik) return;
      }
      handleChange?.(e);
    },
    [clearStatusError, onChange, keepOnChangeFormik, handleChange],
  );

  const radios = React.useMemo(
    () =>
      options.map((option, index) => (
        <FormControlLabel
          key={`radio-${id}-${index}`}
          control={<Radio />}
          label={getOptionLabel(option)}
          value={getOptionValue(option)}
          {...formControlLabelProps}
        />
      )),
    [options, id, getOptionLabel, getOptionValue, formControlLabelProps],
  );

  return (
    <FormControl fullWidth variant="outlined" ref={ref}>
      {label && <FormLabel id={`${id}-label`}>{label}</FormLabel>}
      <MemoRadioGroup
        {...props}
        id={id}
        name={fieldName}
        value={currentValue}
        onChange={!withFormik ? onChange : handleGroupChange}
      >
        {radios}
      </MemoRadioGroup>
      <FormHelperText id={`${id}-helper-text`} error={error}>
        {currentHelperText}
      </FormHelperText>
    </FormControl>
  );
}

export default RadioGroup;
