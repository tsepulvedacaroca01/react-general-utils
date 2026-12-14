'use client';

import Router from 'next/router.js';
import React from 'react';

const DEFAULT_MESSAGE = 'Tienes cambios sin guardar. ¿Quieres salir de todos modos?';

let skipNextGuard = false;

/**
 * Omite la guardia de cambios sin guardar únicamente para la próxima navegación (útil justo
 * antes de un `router.push(...)` tras guardar un formulario correctamente).
 */
export function skipUnsavedChangesGuardOnce(): void {
  skipNextGuard = true;
}

/**
 * Advierte antes de abandonar una página con cambios sin guardar: muestra el diálogo nativo del
 * navegador al cerrar/recargar pestaña y confirma ante cambios de pathname en Next.js Pages Router
 * (los cambios solo de query string no disparan la advertencia).
 */
export default function useUnsavedChangesGuard(
  isDirty: boolean,
  message: string = DEFAULT_MESSAGE,
): void {
  React.useEffect(() => {
    if (!isDirty) return () => {};

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    const handleRouteChangeStart = (url: string) => {
      if (skipNextGuard) {
        skipNextGuard = false;

        return;
      }

      const targetPath = url.split('?')[0].split('#')[0];
      const currentPath = Router.asPath.split('?')[0].split('#')[0];

      if (targetPath === currentPath || window.confirm(message)) return;

      Router.events.emit('routeChangeError');
      throw 'Route change aborted: unsaved changes.';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    Router.events.on('routeChangeStart', handleRouteChangeStart);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      Router.events.off('routeChangeStart', handleRouteChangeStart);
    };
  }, [isDirty, message]);
}
