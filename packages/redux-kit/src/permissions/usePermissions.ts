'use client';

import React from 'react';

import { usePermissionsContext } from './PermissionsContext';

export type PermissionMatchMode = 'all' | 'any';

/**
 * Evalúa si la persona usuaria posee los permisos requeridos a partir de `PermissionsProvider`.
 *
 * @param permissions Lista de códigos de permiso requeridos.
 * @param mode `'any'` (por defecto): basta tener al menos uno; `'all'`: requiere todos.
 */
export function usePermissions(
  permissions: ReadonlyArray<string>,
  mode: PermissionMatchMode = 'any',
): boolean {
  const { permissionSet, ready, isSuperuser } = usePermissionsContext();

  return React.useMemo(() => {
    if (permissions.length === 0) return true;
    if (!ready) return false;
    if (isSuperuser) return true;

    if (mode === 'any') {
      return permissions.some((permission) => permissionSet.has(permission));
    }
    return permissions.every((permission) => permissionSet.has(permission));
  }, [permissions, mode, permissionSet, ready, isSuperuser]);
}

export default usePermissions;
