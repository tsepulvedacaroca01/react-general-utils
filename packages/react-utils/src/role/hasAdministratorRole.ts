/** Default name of the built-in system administrator role. */
export const SYSTEM_ADMINISTRATOR_ROLE_NAME = 'Administrador';

/**
 * Returns `true` when `roles` contains an entry whose exact `name` matches `roleName`
 * (defaults to `'Administrador'`).
 */
export default function hasAdministratorRole(
  roles: ReadonlyArray<{ name: string }> | null | undefined,
  roleName: string = SYSTEM_ADMINISTRATOR_ROLE_NAME,
): boolean {
  return Boolean(roles?.some((role) => role.name === roleName));
}
