'use client';

import type { TextFieldProps } from '@mui/material/TextField';
import MUITextField from '@mui/material/TextField';
import { formatRut, normalizeRut } from '@tsepulvedacaroca01/react-utils/rut/formatRut';
import { rutErrorMessage } from '@tsepulvedacaroca01/react-utils/rut/rutError';
import { maskRutInput } from '@tsepulvedacaroca01/react-utils/rut/rutMask';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import useFormikField from './useFormikField';

/** Evento emitido por `RutField` con el valor canónico (`12345678-5`). */
export type RutFieldChangeEvent = { target: { name: string; value: string } };

export type RutFieldProps = Omit<TextFieldProps, 'type' | 'value' | 'onChange' | 'defaultValue'> & {
  id: string;
  name?: string;
  value?: string;
  onChange?: (event: RutFieldChangeEvent) => void;
  helperText?: string;
  withFormik?: boolean;
  required?: boolean;
  /** Muestra advertencia sin bloquear el formulario cuando el RUT no es válido. */
  soft?: boolean;
  disableScrollError?: boolean;
  translator?: ErrorTranslator;
};

const NO_SLOT_PROPS: NonNullable<TextFieldProps['slotProps']> = {};
const DEFAULT_PLACEHOLDER = '12.345.678-5';
const WARNING_HELPER_SX = { color: 'warning.main' } as const;
const MemoTextField = React.memo(MUITextField) as typeof MUITextField;

/**
 * Campo de RUT chileno con máscara en vivo (`12.345.678-5`), preservación de cursor,
 * normalización canónica (`12345678-5`) y validación de dígito verificador.
 */
function RutField({
  id,
  name,
  label = 'RUT',
  value,
  onChange,
  onBlur,
  helperText,
  withFormik = true,
  required = false,
  soft = false,
  disableScrollError = false,
  translator,
  placeholder = DEFAULT_PLACEHOLDER,
  slotProps = NO_SLOT_PROPS,
  error: errorProp,
  ...props
}: RutFieldProps) {
  const {
    ref,
    fieldName,
    error: formikError,
    currentValue,
    currentHelperText,
    clearStatusError,
    setFieldValue,
    formik,
  } = useFormikField({
    id,
    name,
    withFormik,
    disableScrollError,
    valueProp: value,
    helperText,
    translator,
  });

  const setFieldTouched = formik?.setFieldTouched;
  const registerField = formik?.registerField;
  const unregisterField = formik?.unregisterField;
  const insideFormik = withFormik && !!formik;

  const inputRef = React.useRef<HTMLInputElement>(null);
  const shownTextRef = React.useRef('');
  const pendingCaretRef = React.useRef<number | null>(null);
  const [blurred, setBlurred] = React.useState(false);

  const rawValue = typeof currentValue === 'string' ? currentValue : '';
  const text = formatRut(rawValue);

  React.useLayoutEffect(() => {
    shownTextRef.current = text;

    const caret = pendingCaretRef.current;
    const input = inputRef.current;

    pendingCaretRef.current = null;

    if (caret !== null && input && document.activeElement === input) {
      input.setSelectionRange(caret, caret);
    }
  });

  React.useEffect(() => {
    if (!insideFormik || soft || !registerField || !unregisterField) return undefined;

    registerField(fieldName, {
      validate: (fieldValue: unknown) =>
        rutErrorMessage(typeof fieldValue === 'string' ? fieldValue : '', { required }) || undefined,
    });

    return () => unregisterField(fieldName);
  }, [insideFormik, soft, registerField, unregisterField, fieldName, required]);

  const handleTextChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const input = event.target;
      const { text: masked, caret } = maskRutInput(
        input.value,
        input.selectionStart ?? input.value.length,
        shownTextRef.current,
      );
      const canonical = normalizeRut(masked);

      pendingCaretRef.current = caret;
      queueMicrotask(() => {
        if (document.activeElement === input) input.setSelectionRange(caret, caret);
      });

      clearStatusError();
      onChange?.({ target: { name: fieldName, value: canonical } });

      if (insideFormik) setFieldValue?.(fieldName, canonical);
    },
    [clearStatusError, onChange, fieldName, insideFormik, setFieldValue],
  );

  const handleBlur = React.useCallback(
    (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setBlurred(true);
      if (insideFormik) setFieldTouched?.(fieldName, true);
      onBlur?.(event);
    },
    [insideFormik, setFieldTouched, fieldName, onBlur],
  );

  const localMessage = blurred ? rutErrorMessage(rawValue, { required: required && !soft }) : '';
  const showLocalError = !insideFormik && !soft && !!localMessage;
  const showWarning = soft && !!localMessage && !!rawValue;

  const error = formikError || showLocalError || Boolean(errorProp);
  let shownHelperText = currentHelperText;

  if (showLocalError || showWarning) shownHelperText = localMessage;

  const mergedSlotProps = React.useMemo(() => {
    const htmlInput = (slotProps.htmlInput ?? {}) as Record<string, unknown>;

    return {
      ...slotProps,
      htmlInput: {
        inputMode: 'text',
        autoComplete: 'off',
        spellCheck: false,
        ...htmlInput,
      },
      formHelperText: showWarning
        ? { ...(slotProps.formHelperText as object | undefined), sx: WARNING_HELPER_SX }
        : slotProps.formHelperText,
    } as NonNullable<TextFieldProps['slotProps']>;
  }, [slotProps, showWarning]);

  return (
    <MemoTextField
      {...props}
      ref={ref}
      inputRef={inputRef}
      id={id}
      label={label}
      name={fieldName}
      type="text"
      required={required}
      placeholder={placeholder}
      error={error}
      value={text}
      onChange={handleTextChange}
      onBlur={handleBlur}
      helperText={shownHelperText}
      slotProps={mergedSlotProps}
    />
  );
}

export default RutField;
