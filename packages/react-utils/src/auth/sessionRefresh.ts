import axios from 'axios';
import { getCookie, setCookie } from 'cookies-next/client';

import { isTokenExpired } from './jwtPermissions';
import { getSessionCookieOptions } from './sessionCookies';

export type SessionRefreshConfig = {
  /** Endpoint del servidor para persistir el par `{ access, refresh }` como cookies. */
  sessionEndpoint: string;
  /** Endpoint del servidor que renueva la sesión usando la cookie HttpOnly `refresh`. */
  refreshEndpoint: string;
  /** Endpoint del servidor para cerrar la sesión y limpiar cookies. */
  logoutEndpoint: string;
  /** Nombre del Web Lock que serializa renovaciones concurrentes entre pestañas. */
  lockName: string;
  /** Ruta de la pantalla de acceso a la cual redirigir cuando la sesión expira. */
  loginPath: string;
  /** Nombre de la cookie que almacena el token de acceso legible por JS. */
  accessCookieName: string;
};

export const DEFAULT_SESSION_REFRESH_CONFIG: SessionRefreshConfig = {
  sessionEndpoint: '/_auth/session',
  refreshEndpoint: '/_auth/refresh',
  logoutEndpoint: '/_auth/logout',
  lockName: 'app-auth-refresh',
  loginPath: '/login',
  accessCookieName: 'access',
};

/** El refresh token dejó de ser válido (expirado, revocado o cuenta deshabilitada): requiere nuevo login. */
export class SessionExpiredError extends Error {
  response = { status: 401, data: { code: 'session_expired' } };

  constructor() {
    super('Session expired');
    this.name = 'SessionExpiredError';
  }
}

function isHttps(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'https:';
}

export type SessionRefreshClient = {
  redirectToLogin: () => void;
  writeAccessCookie: (access: string) => void;
  persistSession: (tokens: { access: string; refresh: string }) => Promise<void>;
  endServerSession: () => void;
  refreshAccessToken: (staleAccess?: string) => Promise<string>;
};

/**
 * Crea un cliente de renovación de sesión parametrizado con sus propios endpoints, ruta de login
 * y nombre de Web Lock, sin acoplarse a rutas fijas de una aplicación concreta.
 */
export function createSessionRefresh(
  overrides: Partial<SessionRefreshConfig> = {},
): SessionRefreshClient {
  const config: SessionRefreshConfig = { ...DEFAULT_SESSION_REFRESH_CONFIG, ...overrides };
  let inFlightRefresh: Promise<string> | null = null;

  function redirectToLogin(): void {
    if (typeof window === 'undefined') return;

    const { pathname, search } = window.location;

    if (pathname.startsWith(config.loginPath)) return;

    window.location.href = `${config.loginPath}?next=${encodeURIComponent(`${pathname}${search}`)}`;
  }

  function writeAccessCookie(access: string): void {
    setCookie(config.accessCookieName, access, getSessionCookieOptions('access', isHttps()));
  }

  async function persistSession(tokens: { access: string; refresh: string }): Promise<void> {
    await axios.post(config.sessionEndpoint, tokens, { baseURL: '' });
  }

  function endServerSession(): void {
    if (typeof fetch === 'undefined') return;

    fetch(config.logoutEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
      keepalive: true,
    }).catch(() => {
      // Las cookies de cliente ya fueron limpiadas; ignorar fallos de red al salir.
    });
  }

  async function runRefresh(staleAccess: string | undefined): Promise<string> {
    const current = getCookie(config.accessCookieName);
    const currentToken = typeof current === 'string' ? current : undefined;

    if (staleAccess && currentToken && currentToken !== staleAccess && !isTokenExpired(currentToken)) {
      return currentToken;
    }

    try {
      const { data } = await axios.post<{ access: string }>(config.refreshEndpoint, {}, { baseURL: '' });

      return data.access;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        redirectToLogin();

        throw new SessionExpiredError();
      }

      throw error;
    }
  }

  function refreshAccessToken(staleAccess?: string): Promise<string> {
    if (inFlightRefresh) return inFlightRefresh;

    const task = () => runRefresh(staleAccess);
    const run: Promise<string> = Promise.resolve(
      typeof navigator !== 'undefined' && navigator.locks
        ? navigator.locks.request(config.lockName, task)
        : task(),
    );
    const shared = run.finally(() => {
      inFlightRefresh = null;
    });

    inFlightRefresh = shared;

    return shared;
  }

  return {
    redirectToLogin,
    writeAccessCookie,
    persistSession,
    endServerSession,
    refreshAccessToken,
  };
}

let defaultClient = createSessionRefresh();

/** Configura la instancia por defecto usada por las funciones exportadas del módulo. */
export function configureSessionRefresh(overrides: Partial<SessionRefreshConfig>): void {
  defaultClient = createSessionRefresh(overrides);
}

/** Restablece la configuración por defecto (útil en tests). */
export function resetSessionRefreshForTests(): void {
  defaultClient = createSessionRefresh();
}

/** Redirige el navegador a la página de inicio de sesión preservando `next`. */
export function redirectToLogin(): void {
  defaultClient.redirectToLogin();
}

/** Escribe la cookie de acceso con los mismos atributos que utiliza el servidor. */
export function writeAccessCookie(access: string): void {
  defaultClient.writeAccessCookie(access);
}

/** Envía el par de tokens al endpoint de sesión del servidor para almacenarlos en cookies. */
export function persistSession(tokens: { access: string; refresh: string }): Promise<void> {
  return defaultClient.persistSession(tokens);
}

/** Expira las cookies de sesión en el servidor (fire-and-forget con `keepalive`). */
export function endServerSession(): void {
  defaultClient.endServerSession();
}

/**
 * Renueva el token de acceso a través del endpoint configurado compartiendo la llamada en vuelo
 * dentro de la pestaña y serializando entre pestañas mediante Web Locks.
 */
export function refreshAccessToken(staleAccess?: string): Promise<string> {
  return defaultClient.refreshAccessToken(staleAccess);
}
