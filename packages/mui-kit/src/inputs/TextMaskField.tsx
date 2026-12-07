'use client';

import type { TextFieldProps } from '@mui/material/TextField';
import MUITextField from '@mui/material/TextField';
import React from 'react';
import type { IMaskInputProps } from 'react-imask';
import { IMaskInput } from 'react-imask';

import type { ErrorTranslator } from './displayHelperText';
import useFormikTextField from './useFormikTextField';

type TextFieldMaskProps = {
  id: string;
  name?: string;
  onChange?: (event: { target: { name: string; value: string } }) => void;
  maskProps?: IMaskInputProps<HTMLInputElement>;
};

const TextFieldMask = React.forwardRef<HTMLInputElement, TextFieldMaskProps>(
  function TextFieldMask({ id, name, onChange, maskProps, ...other }, ref) {
    return (
      <IMaskInput
        {...other}
        inputRef={ref}
        onAccept={(value: unknown) =>
          onChange?.({
            target: {
              name: name || id,
              value: String(value ?? ''),
            },
          })
        }
        {...(maskProps as Record<string, unknown>)}
      />
    );
  },
);

export type TextMaskFieldProps = TextFieldProps & {
  id: string;
  helperText?: string;
  withFormik?: boolean;
  keepOnChangeFormik?: boolean;
  disableScrollError?: boolean;
  displayCurrentLength?: boolean;
  translator?: ErrorTranslator;
  maskProps?: IMaskInputProps<HTMLInputElement>;
};

const NO_SLOT_PROPS: NonNullable<TextFieldProps['slotProps']> = {};
const MemoTextField = React.memo(MUITextField) as typeof MUITextField;

/** Campo de texto con máscara (`react-imask`) e integración opcional con Formik. */
function TextMaskField({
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
  maskProps,
  slotProps = NO_SLOT_PROPS,
  error: errorProp,
  ...props
}: TextMaskFieldProps) {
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
        inputComponent: TextFieldMask,
        inputProps: {
          ...existingInputProps,
          maskProps,
        },
      },
    } as unknown as NonNullable<TextFieldProps['slotProps']>;
  }, [slotProps, maskProps]);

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

export default TextMaskField;
