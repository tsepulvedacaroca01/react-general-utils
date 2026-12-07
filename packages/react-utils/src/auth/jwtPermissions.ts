import { decodeJwt } from 'jose';

/** Forma cruda del claim `permissions`: cadena comprimida en base64url o arreglo de strings. */
export type PermissionsClaim = string[] | string | undefined;

/**
 * Descomprime una cadena `deflate-raw` + base64url (por ejemplo, generada con
 * `zlib.compress(json, wbits=-15)` en el backend). Lanza si la entrada es inválida o si el
 * runtime no soporta `DecompressionStream('deflate-raw')`.
 */
async function inflatePermissions(encoded: string): Promise<string[]> {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64);
  const compressed = Uint8Array.from(binary, (char) => char.charCodeAt(0));

  const inflated = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));

  return JSON.parse(await new Response(inflated).text()) as string[];
}

/**
 * Igual que {@link inflatePermissions}, pero devuelve `[]` cuando no puede decodificar
 * (fallback seguro para guardias de ruta: sin permisos legibles equivale a sin acceso).
 */
export async function decompressPermissions(encoded: string): Promise<string[]> {
  try {
    return await inflatePermissions(encoded);
  } catch {
    return [];
  }
}

/** Normaliza el claim `permissions` (ausente, comprimido o arreglo plano) a `string[]`. */
export async function resolvePermissionsClaim(raw: PermissionsClaim): Promise<string[]> {
  if (!raw) return [];
  if (typeof raw === 'string') return decompressPermissions(raw);

  return raw;
}

/**
 * Lee los códigos de permisos de un JWT **sin verificar la firma** (solo para comparaciones en
 * cliente; la verificación autoritativa debe realizarse con `verifyJwt` en servidor/backend).
 * Devuelve `null` si el token falta, está malformado o no se puede descomprimir.
 */
export async function getPermissionsFromToken(
  token: string | undefined | null,
): Promise<string[] | null> {
  if (!token) return null;

  try {
    const { permissions } = decodeJwt<{ permissions?: PermissionsClaim }>(token);

    if (typeof permissions === 'string') return await inflatePermissions(permissions);

    return await resolvePermissionsClaim(permissions);
  } catch {
    return null;
  }
}

/** Devuelve `true` si el JWT falta, está malformado o expira dentro de `skewSeconds`. */
export function isTokenExpired(token: string | undefined | null, skewSeconds = 30): boolean {
  if (!token) return true;

  try {
    const { exp } = decodeJwt(token);

    return exp === undefined || exp * 1000 <= Date.now() + skewSeconds * 1000;
  } catch {
    return true;
  }
}

/** Igualdad sin importar orden ni duplicados entre dos listas de permisos. */
export function haveSamePermissions(a: readonly string[], b: readonly string[]): boolean {
  const setA = new Set(a);
  const setB = new Set(b);

  if (setA.size !== setB.size) return false;

  return [...setA].every((permission) => setB.has(permission));
}
