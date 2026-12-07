'use client';

import React from 'react';
import { useSelector } from 'react-redux';

import { DrawerKeyContext } from './DrawerTemplate';
import { selectDrawerState } from './slice';

/**
 * Punto de montaje global de los drawers registrados en el slice `drawer` de Redux.
 * Debe montarse una sola vez cerca de la raíz de la aplicación (o vía `GlobalOverlays`).
 */
export function DrawerHost(): React.ReactElement {
  const { components, orderComponents } = useSelector(selectDrawerState);

  return (
    <>
      {orderComponents.map((key) => {
        const entry = components[key];
        if (!entry) return null;

        return (
          <DrawerKeyContext.Provider key={key} value={key}>
            {entry.Component}
          </DrawerKeyContext.Provider>
        );
      })}
    </>
  );
}

export default DrawerHost;
