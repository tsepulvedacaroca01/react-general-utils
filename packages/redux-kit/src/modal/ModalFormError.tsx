'use client';

import Alert from '@mui/material/Alert';
import { FormikContext } from 'formik';
import React from 'react';

export type ModalFormErrorProps = {
  /** Mensaje explícito opcional; si se omite, lee `formik.status.errors.__all__`. */
  error?: string | string[] | null;
};

/**
 * Muestra errores de formulario que no pertenecen a un campo específico (`__all__`, 403 o error de servidor)
 * en la parte superior del cuerpo del modal.
 */
export function ModalFormError({ error }: ModalFormErrorProps): React.ReactElement | null {
  const formik = React.useContext(FormikContext);
  const status = formik?.status as { errors?: Record<string, unknown> } | undefined;
  const rawMessage: unknown = error !== undefined ? error : status?.errors?.__all__;
  const text = Array.isArray(rawMessage) ? rawMessage.join(' ') : rawMessage;

  if (typeof text !== 'string' || !text.trim()) return null;

  return (
    <Alert severity="error" variant="outlined" sx={{ mb: 2 }}>
      {text}
    </Alert>
  );
}

export default ModalFormError;
