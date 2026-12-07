'use client';

import Box from '@mui/material/Box';
import React from 'react';

export type ModalFormProps = {
  /** Manejador de envío del formulario (p. ej. `handleSubmit` de Formik). */
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  /** Contenido del formulario (`DialogContent` y `ModalFooter submitsForm`). */
  children: React.ReactNode;
  /** Componente opcional para enfocar el primer campo con error (p. ej. `FormErrorFocus`). */
  errorFocusSlot?: React.ReactNode;
};

/**
 * Envuelve el cuerpo y pie de un modal de formulario en un `<form>` nativo en columna flexible,
 * manteniendo `DialogContent` como única zona desplazable.
 */
export function ModalForm({
  onSubmit,
  children,
  errorFocusSlot,
}: ModalFormProps): React.ReactElement {
  return (
    <Box
      component="form"
      noValidate
      onSubmit={onSubmit}
      sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0 }}
    >
      {errorFocusSlot}
      {children}
    </Box>
  );
}

export default ModalForm;
