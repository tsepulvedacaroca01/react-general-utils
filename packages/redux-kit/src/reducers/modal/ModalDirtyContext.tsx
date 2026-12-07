'use client';

import React from 'react';

/**
 * Permite que encabezado y pie de un modal sepan si el formulario interno tiene cambios sin guardar
 * sin propagar el indicador manualmente. `ModalTemplate` provee el valor desde su prop `isDirty`.
 */
export const ModalDirtyContext = React.createContext<boolean>(false);

/**
 * Identificador único asignado por `ModalHost` a cada modal apilado para enlazar `open` y `deleteModal`.
 */
export const ModalKeyContext = React.createContext<string | undefined>(undefined);

export function useModalDirty(): boolean {
  return React.useContext(ModalDirtyContext);
}

export function useModalKey(): string | undefined {
  return React.useContext(ModalKeyContext);
}

export default ModalDirtyContext;
