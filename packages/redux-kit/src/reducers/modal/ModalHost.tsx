'use client';

import React from 'react';
import { useSelector } from 'react-redux';

import { ModalKeyContext } from './ModalDirtyContext';
import { selectModalState } from './slice';

/**
 * Punto de montaje global de los modales registrados en el slice `modal` de Redux.
 * Debe montarse una sola vez cerca de la raíz de la aplicación (o vía `GlobalOverlays`).
 */
export function ModalHost(): React.ReactElement {
  const { components, orderComponents } = useSelector(selectModalState);

  return (
    <>
      {orderComponents.map((key) => {
        const entry = components[key];
        if (!entry) return null;

        return (
          <ModalKeyContext.Provider key={key} value={key}>
            {entry.Component}
          </ModalKeyContext.Provider>
        );
      })}
    </>
  );
}

export default ModalHost;
