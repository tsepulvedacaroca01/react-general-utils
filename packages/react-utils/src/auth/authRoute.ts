import type { IncomingMessage } from 'node:http';

function firstHeader(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;

  return raw?.split(',')[0]?.trim() || undefined;
}

/** Host real usado por el navegador (prioriza `X-Forwarded-Host` detrás de un proxy/balanceador). */
export function getRequestHost(req: IncomingMessage): string | undefined {
  return firstHeader(req.headers['x-forwarded-host']) ?? firstHeader(req.headers.host);
}

/** Protocolo del request entrante (`X-Forwarded-Proto` o `'http'` por defecto). */
export function getRequestProto(req: IncomingMessage): string {
  return firstHeader(req.headers['x-forwarded-proto']) ?? 'http';
}

/**
 * Extrae `X-Forwarded-For` del request entrante para reenviarlo en llamadas servidor-a-API
 * y preservar la IP del cliente en límites de tasa (throttling).
 */
export function getForwardedForHeaders(req: IncomingMessage): Record<string, string> {
  const raw = req.headers['x-forwarded-for'];
  const value = Array.isArray(raw) ? raw.join(', ') : raw;

  return value ? { 'X-Forwarded-For': value } : {};
}

/** URL pública absoluta del request entrante, útil para resolver endpoints por tenant. */
export function getRequestUrl(req: IncomingMessage): string {
  return `${getRequestProto(req)}://${getRequestHost(req) ?? 'localhost'}${req.url ?? '/'}`;
}

/**
 * Guardia CSRF para rutas que escriben cookies de sesión: verifica que el header `Origin`
 * coincida exactamente con el host de la solicitud.
 */
export function isSameOriginRequest(req: IncomingMessage): boolean {
  const origin = firstHeader(req.headers.origin);
  const host = getRequestHost(req);

  if (!origin || !host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
