'use client';

import React from 'react';

export type PermissionsContextValue = {
  permissions: ReadonlyArray<string>;
  permissionSet: ReadonlySet<string>;
  ready: boolean;
  isSuperuser: boolean;
};

const EMPTY_PERMISSIONS: ReadonlyArray<string> = [];
const EMPTY_SET: ReadonlySet<string> = new Set<string>();

export const PermissionsContext = React.createContext<PermissionsContextValue>({
  permissions: EMPTY_PERMISSIONS,
  permissionSet: EMPTY_SET,
  ready: true,
  isSuperuser: false,
});

export type PermissionsProviderProps = {
  /** Lista de códigos de permiso del usuario autenticado. */
  permissions: ReadonlyArray<string>;
  /** Indica si los permisos ya fueron cargados (por defecto `true`). */
  ready?: boolean;
  /** Cuando es `true`, concede acceso a cualquier permiso una vez `ready` sea `true`. */
  isSuperuser?: boolean;
  children: React.ReactNode;
};

/**
 * Proveedor desacoplado de permisos para `usePermissions` y `PermissionGate`.
 * Permite alimentar permisos desde Redux, RTK Query, sesión SSR o contexto propio sin acoplarse a `RootState`.
 */
export function PermissionsProvider({
  permissions,
  ready = true,
  isSuperuser = false,
  children,
}: PermissionsProviderProps): React.ReactElement {
  const value = React.useMemo<PermissionsContextValue>(
    () => ({
      permissions,
      permissionSet: new Set(permissions),
      ready,
      isSuperuser,
    }),
    [permissions, ready, isSuperuser],
  );

  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>;
}

export function usePermissionsContext(): PermissionsContextValue {
  return React.useContext(PermissionsContext);
}

export default PermissionsProvider;
