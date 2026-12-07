'use client';

import type React from 'react';

import { usePermissionsContext } from './PermissionsContext';
import type { PermissionMatchMode } from './usePermissions';
import usePermissions from './usePermissions';

export type PermissionGateProps = {
  /** Permisos requeridos para renderizar `children`. */
  permissions: ReadonlyArray<string>;
  /** `'any'` (por defecto): al menos un permiso; `'all'`: todos los permisos. */
  mode?: PermissionMatchMode;
  children: React.ReactNode;
  /** Contenido alternativo cuando el acceso es denegado (por defecto `null`). */
  fallback?: React.ReactNode;
  /** Contenido alternativo mientras `ready` es `false` (por defecto usa `fallback`). */
  loadingFallback?: React.ReactNode;
};

/**
 * Renderiza `children` únicamente cuando `PermissionsProvider` satisface los permisos requeridos.
 */
export function PermissionGate({
  permissions,
  mode = 'any',
  children,
  fallback = null,
  loadingFallback,
}: PermissionGateProps): React.ReactElement | null {
  const { ready } = usePermissionsContext();
  const hasAccess = usePermissions(permissions, mode);

  if (!ready && permissions.length > 0) {
    return (loadingFallback !== undefined ? loadingFallback : fallback) as React.ReactElement | null;
  }

  if (!hasAccess) {
    return fallback as React.ReactElement | null;
  }

  return children as React.ReactElement | null;
}

export default PermissionGate;
