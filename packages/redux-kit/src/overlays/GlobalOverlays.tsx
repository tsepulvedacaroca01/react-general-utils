'use client';

import React from 'react';

import DrawerHost from '../reducers/drawer/DrawerHost';
import ModalHost from '../reducers/modal/ModalHost';

export type GlobalOverlaysProps = {
  /** Desactiva el montaje de `ModalHost`. */
  disableModals?: boolean;
  /** Desactiva el montaje de `DrawerHost`. */
  disableDrawers?: boolean;
  /** Overlays adicionales específicos de la aplicación consumidora. */
  children?: React.ReactNode;
};

/**
 * Punto de montaje unificado para overlays globales (`ModalHost` y `DrawerHost`).
 * Montar una sola vez dentro del `<Provider store={store}>` de la aplicación.
 */
export function GlobalOverlays({
  disableModals = false,
  disableDrawers = false,
  children,
}: GlobalOverlaysProps): React.ReactElement {
  return (
    <>
      {!disableModals && <ModalHost />}
      {!disableDrawers && <DrawerHost />}
      {children}
    </>
  );
}

export default GlobalOverlays;
