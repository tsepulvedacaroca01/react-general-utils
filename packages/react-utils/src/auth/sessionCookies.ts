/**
 * Duración máxima de las cookies de sesión en el navegador. Los JWT llevan su propia
 * expiración; este valor solo acota cuánto tiempo persiste la cookie entre visitas.
 */
export const SESSION_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

export type SessionCookieName = 'access' | 'refresh';

export type SessionCookieOptions = {
  path: string;
  sameSite: 'lax';
  httpOnly: boolean;
  secure: boolean;
  maxAge: number;
};

/**
 * Fuente única de verdad para los atributos de las cookies de sesión (`access` legible por JS
 * para enviar como `Bearer`; `refresh` `HttpOnly` para que solo el servidor la manipule).
 * Sin atributo `Domain` (host-only) para aislar cada subdominio/tenant.
 */
export function getSessionCookieOptions(
  name: SessionCookieName,
  secure: boolean,
): SessionCookieOptions {
  return {
    path: '/',
    sameSite: 'lax',
    httpOnly: name === 'refresh',
    secure,
    maxAge: SESSION_COOKIE_MAX_AGE,
  };
}

/** `Secure` solo aplica sobre HTTPS (los navegadores la rechazan sobre HTTP plano). */
export function isSecureRequest(
  forwardedProto: string | null | undefined,
  protocol?: string,
): boolean {
  const proto = forwardedProto?.split(',')[0]?.trim().toLowerCase();

  if (proto) return proto === 'https';

  return protocol === 'https:';
}

/** Serializa un valor de header `Set-Cookie`. */
export function serializeCookie(
  name: string,
  value: string,
  options: Partial<SessionCookieOptions> & { domain?: string },
): string {
  const parts = [`${name}=${encodeURIComponent(value)}`];

  parts.push(`Path=${options.path ?? '/'}`);
  if (options.domain) parts.push(`Domain=${options.domain}`);
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
  if (options.httpOnly) parts.push('HttpOnly');
  if (options.secure) parts.push('Secure');
  if (options.sameSite) parts.push(`SameSite=${options.sameSite[0].toUpperCase()}${options.sameSite.slice(1)}`);

  return parts.join('; ');
}

/**
 * Devuelve todos los valores de una cookie `name` presentes en un header `Cookie` crudo,
 * en orden de aparición y sin duplicados. Útil cuando conviven cookies legadas con `Domain`
 * junto a cookies host-only.
 */
export function readCookieValues(cookieHeader: string | null | undefined, name: string): string[] {
  if (!cookieHeader) return [];

  const values: string[] = [];

  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');

    if (separator >= 0 && part.slice(0, separator).trim() === name) {
      let value = part.slice(separator + 1).trim();

      if (value.length > 1 && value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);

      try {
        value = decodeURIComponent(value);
      } catch {
        // Valor no codificado en URI: conservar tal cual.
      }

      if (value && !values.includes(value)) values.push(value);
    }
  }

  return values;
}

/**
 * Genera headers `Set-Cookie` que expiran únicamente la variante legada `Domain=<host>`
 * de las cookies de sesión sin tocar la cookie host-only.
 */
export function buildLegacyDomainClearHeaders(
  hostname: string | undefined,
  secure: boolean,
): string[] {
  const host = hostname?.split(':')[0];

  if (!host) return [];

  return (['access', 'refresh'] as const).map((name) =>
    serializeCookie(name, '', {
      ...getSessionCookieOptions(name, secure),
      maxAge: 0,
      domain: host,
    }),
  );
}

/**
 * Genera headers `Set-Cookie` para guardar un par de tokens recién emitidos. Si se entrega
 * `hostname`, expira primero los duplicados legados `Domain=<host>`.
 */
export function buildSetSessionCookieHeaders(
  tokens: { access: string; refresh: string },
  secure: boolean,
  hostname?: string,
): string[] {
  return [
    ...buildLegacyDomainClearHeaders(hostname, secure),
    ...(['access', 'refresh'] as const).map((name) =>
      serializeCookie(name, tokens[name], getSessionCookieOptions(name, secure)),
    ),
  ];
}

/**
 * Genera headers `Set-Cookie` para expirar las cookies de sesión (tanto la host-only como
 * la variante legada `Domain=<host>` cuando se provee `hostname`).
 */
export function buildClearSessionCookieHeaders(
  hostname: string | undefined,
  secure: boolean,
): string[] {
  const host = hostname?.split(':')[0];
  const domains = host ? [undefined, host] : [undefined];

  return (['access', 'refresh'] as const).flatMap((name) =>
    domains.map((domain) =>
      serializeCookie(name, '', {
        ...getSessionCookieOptions(name, secure),
        maxAge: 0,
        domain,
      }),
    ),
  );
}
