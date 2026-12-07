'use client';

import type { TextFieldProps } from '@mui/material/TextField';
import MUITextField from '@mui/material/TextField';
import React from 'react';
import type { NumericFormatProps } from 'react-number-format';
import { NumericFormat } from 'react-number-format';

import type { ErrorTranslator } from './displayHelperText';
import useFormikTextField from './useFormikTextField';

type TextFieldNumericProps = {
  id: string;
  name?: string;
  value: string | number | null | undefined;
  onChange: (event: { target: { name: string; value: string } }) => void;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  numericProps?: NumericFormatProps;
};

const TextFieldNumeric = React.forwardRef<HTMLInputElement, TextFieldNumericProps>(
  function TextFieldNumeric({ id, name, value, onChange, onBlur, numericProps = {}, ...other }, ref) {
    const [formatValue, setFormatValue] = React.useState<string | number | null | undefined>(value);

    return (
      <NumericFormat
        {...other}
        value={value}
        getInputRef={ref}
        onValueChange={(values) => {
          onChange({
            target: {
              name: name || id,
              value: values.value,
            },
          });
          setFormatValue(values.value);
        }}
        onBlur={(e) => {
          onBlur?.({
            ...e,
            target: {
              ...e.target,
              value: String(formatValue ?? e.target.value),
            },
          });
        }}
        thousandSeparator="."
        decimalSeparator=","
        valueIsNumericString
        {...numericProps}
      />
    );
  },
);

export type TextNumberFieldProps = TextFieldProps & {
  id: string;
  helperText?: string;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  displayCurrentLength?: boolean;
  translator?: ErrorTranslator;
  numericProps?: NumericFormatProps;
};

const NO_SLOT_PROPS: NonNullable<TextFieldProps['slotProps']> = {};
const MemoTextField = React.memo(MUITextField) as typeof MUITextField;

/** Campo numérico formateado (`react-number-format`) con separadores regionales configurables e integración Formik. */
function TextNumberField({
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
  numericProps,
  slotProps = NO_SLOT_PROPS,
  error: errorProp,
  ...props
}: TextNumberFieldProps) {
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

  const mergedSlotProps = React.useMemo(() => {
    const existingInput = (slotProps.input ?? {}) as Record<string, unknown>;
    const existingInputProps = (existingInput.inputProps ?? {}) as Record<string, unknown>;

    return {
      ...slotProps,
      input: {
        ...existingInput,
        inputComponent: TextFieldNumeric,
        inputProps: {
          ...existingInputProps,
          numericProps,
        },
      },
    } as unknown as NonNullable<TextFieldProps['slotProps']>;
  }, [slotProps, numericProps]);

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
      onChange={currentOnChange}
      helperText={currentHelperText}
      slotProps={mergedSlotProps}
    />
  );
}

export default TextNumberField;
