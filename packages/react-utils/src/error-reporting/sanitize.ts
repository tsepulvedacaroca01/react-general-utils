import { routePattern } from './routePattern';

/**
 * Sanitización cliente-side de payloads de reporte de errores:
 * - por clave sensible (`password`, `token`, `cookie`, `rut`, `auth`, etc.);
 * - por valor (JWT, Bearer/Basic, headers Cookie, credenciales en URL, correos, RUTs chilenos,
 *   tarjetas con Luhn válido, secretos hexadecimales/opacos largos y parámetros de query);
 * - con topes estrictos de longitud, profundidad y cantidad de elementos.
 */

export const REDACTED = '[Filtrado]';
export const TRUNCATED = '[Truncado]';

export const MESSAGE_LIMIT = 1000;
export const STACK_LIMIT = 6000;
export const SHORT_LIMIT = 200;
export const VALUE_LIMIT = 200;
const MAX_DEPTH = 4;
const MAX_ITEMS = 30;
const MAX_KEYS = 50;

const SENSITIVE_SUBSTRINGS = [
  'password',
  'passwd',
  'passphrase',
  'secret',
  'token',
  'authorization',
  'cookie',
  'apikey',
  'api_key',
  'api-key',
  'jwt',
  'refresh',
  'csrf',
  'session',
  'credential',
  'signature',
  'private',
  'cvv',
  'cvc',
];
const SENSITIVE_WORDS = new Set(['pin', 'rut', 'dni', 'key', 'auth', 'card', 'access', 'sig', 'otp']);
const CAMEL_SPLIT = /([a-z0-9])([A-Z])/g;
const WORD_SPLIT = /[^a-z0-9]+/;

const SAFE_QUERY_KEYS = new Set(['page', 'page_size', 'limit', 'offset', 'ordering', 'tab', 'status', 'type', 'sort']);

const JWT = /\beyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]*/g;
const BEARER = /\b(bearer|basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi;
const COOKIE_HEADER = /\b(set-cookie|cookie)\s*[:=][^\n\r]*/gi;
const KEY_VALUE =
  /\b([A-Za-z0-9_.-]{0,20}(?:token|secret|password|passwd|passphrase|api[_-]?key|authorization|cookie|signature|credential|csrf|jwt|session)[A-Za-z0-9_.-]{0,20})([ \t]{0,3}["']?[ \t]{0,3}[:=][ \t]{0,3})("[^"\n]{0,300}"|'[^'\n]{0,300}'|[^\s"'&,;}\])]+)/gi;
const URL_CREDENTIALS = /(:\/\/)[^/\s:@]+:[^@\s/]+@/g;
const SIGNED_TOKEN = /\b[\w-]{1,60}:[0-9a-z]{4,8}:[A-Za-z0-9_-]{27,}\b/g;
const PRIVATE_KEY = /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g;
const EMAIL = /\b([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]{0,63}@([A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,})\b/g;
const RUT = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/g;
const CARD = /\b(?:\d[ -]?){12,18}\d\b/g;
const LONG_HEX = /\b[A-Fa-f0-9]{32,}\b/g;
const LONG_OPAQUE = /\b(?=[A-Za-z0-9_-]{0,200}\d)(?=[A-Za-z0-9_-]{0,200}[A-Za-z])[A-Za-z0-9_-]{40,}\b/g;
const QUERY_PARAM = /([?&])([^=&\s#"'<>]{1,60})=([^&\s#"'<>]*)/g;

/** Indica si los valores almacenados bajo `key` deben redactarse siempre. */
export function isSensitiveKey(key: unknown): boolean {
  const text = String(key);
  const lowered = text.toLowerCase();

  if (SENSITIVE_SUBSTRINGS.some((fragment) => lowered.includes(fragment))) return true;

  return text
    .replace(CAMEL_SPLIT, '$1_$2')
    .toLowerCase()
    .split(WORD_SPLIT)
    .some((word) => SENSITIVE_WORDS.has(word));
}

function luhnOk(digits: string): boolean {
  let total = 0;

  for (let index = 0; index < digits.length; index += 1) {
    let number = Number(digits[digits.length - 1 - index]);

    if (index % 2 === 1) {
      number *= 2;

      if (number > 9) number -= 9;
    }

    total += number;
  }

  return total % 10 === 0;
}

function maskCard(match: string): string {
  const digits = match.replace(/\D/g, '');

  return digits.length >= 13 && digits.length <= 19 && luhnOk(digits) ? REDACTED : match;
}

export function truncate(text: string, limit: number): string {
  return text.length <= limit ? text : `${text.slice(0, Math.max(limit - 1, 0))}…`;
}

export function truncateTail(text: string, limit: number): string {
  return text.length <= limit ? text : `…${text.slice(-(limit - 1))}`;
}

/** Enmascara secretos y datos personales dentro de una cadena. */
export function scrub(text: string): string {
  if (!text) return text;

  return text
    .replace(PRIVATE_KEY, REDACTED)
    .replace(JWT, REDACTED)
    .replace(BEARER, (_match, scheme: string) => `${scheme} ${REDACTED}`)
    .replace(COOKIE_HEADER, (_match, name: string) => `${name}: ${REDACTED}`)
    .replace(KEY_VALUE, (_match, key: string, glue: string) => `${key}${glue}${REDACTED}`)
    .replace(URL_CREDENTIALS, `$1${REDACTED}@`)
    .replace(SIGNED_TOKEN, REDACTED)
    .replace(QUERY_PARAM, (match, glue: string, key: string, value: string) =>
      SAFE_QUERY_KEYS.has(key.toLowerCase()) && !isSensitiveKey(key) && value.length <= 60
        ? match
        : `${glue}${key}=${REDACTED}`,
    )
    .replace(CARD, maskCard)
    .replace(RUT, REDACTED)
    .replace(EMAIL, (_match, first: string, domain: string) => `${first}***@${domain}`)
    .replace(LONG_HEX, REDACTED)
    .replace(LONG_OPAQUE, REDACTED);
}

/** Devuelve una cadena sanitizada y acotada en longitud (`''` para `null`/`undefined`). */
export function sanitizeText(value: unknown, limit: number = VALUE_LIMIT, options: { tail?: boolean } = {}): string {
  if (value === null || value === undefined) return '';

  try {
    const raw = typeof value === 'string' ? value : String(value);
    const capped = options.tail ? truncateTail(raw, limit * 2) : truncate(raw, limit * 2);
    const clean = scrub(capped);

    return options.tail ? truncateTail(clean, limit) : truncate(clean, limit);
  } catch {
    return TRUNCATED;
  }
}

/** Copia JSON-segura y sanitizada de cualquier payload: redacta claves sensibles y acota profundidad. */
export function sanitizeData(value: unknown, limit: number = VALUE_LIMIT, depth = 0): unknown {
  if (value === null || value === undefined || typeof value === 'boolean') return value ?? null;

  if (typeof value === 'number') return Number.isFinite(value) ? value : null;

  if (typeof value === 'string') return sanitizeText(value, limit);

  if (depth >= MAX_DEPTH) return TRUNCATED;

  if (Array.isArray(value)) {
    return value.slice(0, MAX_ITEMS).map((item) => sanitizeData(item, limit, depth + 1));
  }

  if (typeof value === 'object') {
    const cleaned: Record<string, unknown> = {};

    try {
      const entries = Object.entries(value as Record<string, unknown>);

      for (let index = 0; index < entries.length; index += 1) {
        if (index >= MAX_KEYS) {
          cleaned[TRUNCATED] = true;

          break;
        }

        const [key, item] = entries[index];

        cleaned[sanitizeText(key, SHORT_LIMIT)] = isSensitiveKey(key) ? REDACTED : sanitizeData(item, limit, depth + 1);
      }
    } catch {
      return TRUNCATED;
    }

    return cleaned;
  }

  return sanitizeText(value, limit);
}

/** Alias semántico para sanitizar cualquier payload antes de enviarlo a un endpoint de monitoreo. */
export function sanitizeErrorPayload<T = unknown>(payload: T, limit: number = VALUE_LIMIT): unknown {
  return sanitizeData(payload, limit, 0);
}

/** Enmascara todos los parámetros de query salvo los de paginación/orden seguros. */
export function sanitizeQuery(query: string): string {
  const params = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
  const parts: string[] = [];

  params.forEach((value, key) => {
    if (parts.length >= MAX_KEYS) return;

    const safe = SAFE_QUERY_KEYS.has(key.toLowerCase()) && !isSensitiveKey(key);

    parts.push(`${sanitizeText(key, 60)}=${safe ? sanitizeText(value, 60) : REDACTED}`);
  });

  return parts.join('&');
}

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** Sanitiza una URL absoluta o relativa: elimina credenciales y fragmento, normaliza IDs y enmascara query. */
export function sanitizeUrl(url: unknown): string {
  if (typeof url !== 'string' || !url) return '';

  try {
    const parts = new URL(url.slice(0, 2000), 'http://relative.invalid');
    const isRelative = parts.host === 'relative.invalid';
    const base = isRelative ? '' : `${parts.protocol}//${parts.host}`;
    const query = sanitizeQuery(parts.search);

    const path = parts.pathname
      .split('/')
      .map((segment) => scrub(decodeSegment(segment)))
      .join('/');

    return truncate(`${base}${routePattern(path)}${query ? `?${query}` : ''}`, 500);
  } catch {
    return TRUNCATED;
  }
}
