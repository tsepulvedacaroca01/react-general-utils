'use client';

import Box from '@mui/material/Box';
import type { CheckboxProps as MUICheckboxProps } from '@mui/material/Checkbox';
import MUICheckbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import type { FormControlLabelProps } from '@mui/material/FormControlLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import useFormikField from './useFormikField';

type OptionProps<T> = {
  option: T;
  label: string;
  checked: boolean;
  onToggle: (option: T, checked: boolean, event: React.SyntheticEvent) => void;
  labelProps?: Omit<FormControlLabelProps, 'control' | 'label'>;
  checkboxProps: Omit<MUICheckboxProps, 'checked' | 'onChange'>;
};

function MultipleCheckboxOption<T>({
  option,
  label,
  checked,
  onToggle,
  labelProps,
  checkboxProps,
}: OptionProps<T>) {
  const handleChange = React.useCallback(
    (event: React.SyntheticEvent, next: boolean) => onToggle(option, next, event),
    [onToggle, option],
  );

  return (
    <Box sx={{ width: 1 }}>
      <FormControlLabel
        {...labelProps}
        label={label}
        control={<MUICheckbox {...checkboxProps} checked={checked} onChange={handleChange} />}
      />
    </Box>
  );
}

const MemoMultipleCheckboxOption = React.memo(
  MultipleCheckboxOption,
) as typeof MultipleCheckboxOption;

export type MultipleCheckboxProps<T> = Omit<MUICheckboxProps, 'checked'> & {
  id: string;
  label: string;
  helperText?: string;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  translator?: ErrorTranslator;
  options: T[];
  values?: T[];
  getOptionLabel: (option: T) => string;
  isOptionChecked: (option: T, values: T[]) => boolean;
  labelProps?: Omit<FormControlLabelProps, 'control' | 'label'>;
};

/** Grupo de casillas de selección múltiple con filas memoizadas e integración Formik. */
function MultipleCheckbox<T>({
  id,
  name,
  label,
  helperText,
  values,
  onChange,
  options,
  labelProps,
  getOptionLabel,
  isOptionChecked,
  withFormik = true,
  keepOnChangeFormik = false,
  disableScrollError = false,
  translator,
  ...props
}: MultipleCheckboxProps<T>) {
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
    valueProp: values,
    helperText,
    translator,
  });

  const handleToggle = React.useCallback(
    (option: T, checked: boolean, event: React.SyntheticEvent) => {
      if (!withFormik) {
        (onChange as ((e: React.SyntheticEvent, checked: boolean) => void) | undefined)?.(
          event,
          checked,
        );

        return;
      }

      clearStatusError();
      if (onChange) {
        (onChange as (e: React.SyntheticEvent, checked: boolean) => void)(event, checked);
        if (!keepOnChangeFormik) return;
      }

      const currentVal: T[] = [...((currentValue as T[] | null) || [])];

      if (checked) {
        currentVal.push(option);
      } else {
        const currentIndex = currentVal.indexOf(option);

        if (currentIndex > -1) currentVal.splice(currentIndex, 1);
      }

      setFieldValue?.(fieldName, currentVal);
    },
    [withFormik, clearStatusError, onChange, keepOnChangeFormik, currentValue, setFieldValue, fieldName],
  );

  return (
    <FormControl fullWidth variant="outlined" ref={ref}>
      {label && <FormLabel id={`${id}-label`}>{label}</FormLabel>}
      {options.map((option, index) => (
        <MemoMultipleCheckboxOption<T>
          key={`multiple-checkbox-${id}-${index}`}
          option={option}
          label={getOptionLabel(option)}
          checked={isOptionChecked(option, (currentValue as T[] | undefined) || [])}
          onToggle={handleToggle}
          labelProps={labelProps}
          checkboxProps={props}
        />
      ))}
      <FormHelperText id={`${id}-helper-text`} error={error}>
        {currentHelperText}
      </FormHelperText>
    </FormControl>
  );
}

export default MultipleCheckbox;
