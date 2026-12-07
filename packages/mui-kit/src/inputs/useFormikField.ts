'use client';

import getValueFromString from '@tsepulvedacaroca01/react-utils/objects/getValueFromString';
import setValueFromString from '@tsepulvedacaroca01/react-utils/objects/setValueFromString';
import { FormikContext, type FormikContextType } from 'formik';
import React from 'react';

import type { ErrorTranslator } from './displayHelperText';
import displayHelperText from './displayHelperText';

const NO_INTERPOLATION: Record<string, unknown> = {};

export type UseFormikFieldOptions = {
  id: string;
  name?: string;
  withFormik?: boolean;
  disableScrollError?: boolean;
  interpolation?: Record<string, unknown>;
  valueProp?: unknown;
  helperText?: string;
  /** Traductor opcional para mensajes de error de validación. */
  translator?: ErrorTranslator;
};

/**
 * Lee un único campo desde el contexto ambiental de Formik (sin warnings cuando `withFormik={false}`),
 * retornando valores primitivos y callbacks estables para que los controles memoizados eviten re-renders.
 */
function useFormikField({
  id,
  name,
  withFormik = true,
  disableScrollError = false,
  interpolation = NO_INTERPOLATION,
  valueProp,
  helperText,
  translator,
}: UseFormikFieldOptions) {
  const ref = React.useRef<HTMLInputElement>(null);
  const formik = React.useContext(
    FormikContext as React.Context<FormikContextType<Record<string, unknown>> | undefined>,
  );

  const fieldName = name || id;
  const active = withFormik && !!formik;

  const touchedField = active ? getValueFromString(fieldName, formik.touched) : undefined;
  const errorText = active ? getValueFromString(fieldName, formik.errors) : undefined;
  const statusText = active
    ? getValueFromString(
        fieldName,
        (formik.status as { errors?: Record<string, unknown> } | undefined)?.errors,
      )
    : undefined;

  const error = active ? (!!touchedField && !!errorText) || !!statusText : false;

  const textError = React.useMemo<string | undefined>(() => {
    if (!active) return '';

    const text = (touchedField && errorText) || statusText;

    return displayHelperText(text, translator, interpolation);
  }, [active, touchedField, errorText, statusText, translator, interpolation]);

  const currentValue = !withFormik
    ? valueProp
    : formik && getValueFromString(fieldName, formik.values);

  const currentHelperText = error ? textError : helperText;

  const statusRef = React.useRef(formik?.status);

  React.useLayoutEffect(() => {
    statusRef.current = formik?.status;
  });

  const setStatus = formik?.setStatus;
  const hasStatusError = !!statusText;

  const clearStatusError = React.useCallback(() => {
    const status = statusRef.current as { errors?: Record<string, unknown> } | undefined;

    if (!hasStatusError || !setStatus || !status?.errors) return;

    setStatus({
      ...status,
      errors: setValueFromString(fieldName, undefined, status.errors),
    });
  }, [hasStatusError, setStatus, fieldName]);

  const submitCount = formik?.submitCount;

  React.useEffect(() => {
    if (!error || disableScrollError) return;
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [disableScrollError, error, textError, submitCount]);

  return {
    ref,
    fieldName,
    error,
    currentValue,
    currentHelperText,
    clearStatusError,
    handleChange: formik?.handleChange,
    setFieldValue: formik?.setFieldValue,
    formik,
  };
}

export default useFormikField;
