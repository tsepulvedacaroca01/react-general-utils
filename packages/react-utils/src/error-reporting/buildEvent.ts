import { uuidv4 } from '../string/uuidv4';
import { describeError } from './describeError';
import { routePattern } from './routePattern';
import {
  MESSAGE_LIMIT,
  sanitizeData,
  sanitizeText,
  sanitizeUrl,
  STACK_LIMIT,
} from './sanitize';
import type { Breadcrumb, EventEnvironment, EventInput, HttpInfo, ReportedEvent } from './types';

export type { ErrorKind, EventEnvironment, EventInput, HttpInfo, ReportedEvent } from './types';

/** Tamaño máximo de un evento individual para dejar margen al sobre `{"events":[...]}`. */
export const MAX_EVENT_BYTES = 12 * 1024;

const HTTP_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']);

/** Longitud UTF-8 en bytes de una cadena. */
export function byteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(text).length;

  return unescape(encodeURIComponent(text)).length;
}

function cleanHttp(http: HttpInfo): ReportedEvent['http'] {
  const method = String(http.method || '').toUpperCase();
  const cleaned: NonNullable<ReportedEvent['http']> = {
    method: HTTP_METHODS.has(method) ? method : 'GET',
    endpoint: routePattern(sanitizeText(http.endpoint, 300)),
    duration_ms: Math.max(0, Math.round(http.duration_ms || 0)),
  };

  if (typeof http.status === 'number') cleaned.status = http.status;

  return cleaned;
}

function fitEvent(event: ReportedEvent): ReportedEvent {
  let fitted = event;

  while (byteLength(JSON.stringify(fitted)) > MAX_EVENT_BYTES && fitted.breadcrumbs.length > 0) {
    fitted = { ...fitted, breadcrumbs: fitted.breadcrumbs.slice(Math.ceil(fitted.breadcrumbs.length / 4)) };
  }

  if (byteLength(JSON.stringify(fitted)) > MAX_EVENT_BYTES) {
    fitted = { ...fitted, stack: fitted.stack.slice(0, 2000) };
  }

  if (byteLength(JSON.stringify(fitted)) > MAX_EVENT_BYTES) {
    fitted = { ...fitted, stack: '', message: fitted.message.slice(0, 300) };
  }

  return fitted;
}

/** Construye y sanitiza un evento listo para transporte, o devuelve `null` si no aporta información. */
export function buildEvent(input: EventInput, env: EventEnvironment): ReportedEvent | null {
  try {
    if ((input.error === undefined || input.error === null) && !input.name && !input.message && !input.http) {
      return null;
    }

    const described = describeError(input.error);
    const name = sanitizeText(input.name ?? described.name, 120);
    const message = sanitizeText(input.message ?? described.message, MESSAGE_LIMIT);

    if (!name && !message && !input.http) return null;

    const event: ReportedEvent = {
      event_id: (env.uuid ?? uuidv4)(),
      occurred_at: env.now.toISOString(),
      kind: input.kind,
      name,
      message,
      stack: sanitizeText(described.stack, STACK_LIMIT),
      release: sanitizeText(env.release, 40),
      route: routePattern(sanitizeText(env.route, 300)),
      url: sanitizeUrl(env.url),
      client: {
        user_agent: sanitizeText(env.userAgent, 300),
        viewport: sanitizeText(env.viewport, 20),
        locale: sanitizeText(env.locale, 20),
        online: Boolean(env.online),
      },
      breadcrumbs: env.breadcrumbs.map((crumb) => ({
        ...crumb,
        data: sanitizeData(crumb.data) as Breadcrumb['data'],
      })),
    };

    if (input.http) event.http = cleanHttp(input.http);

    return fitEvent(event);
  } catch {
    return null;
  }
}
