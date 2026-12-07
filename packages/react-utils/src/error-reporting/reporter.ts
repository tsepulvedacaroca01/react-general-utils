import { breadcrumbs } from './breadcrumbs';
import { buildEvent } from './buildEvent';
import { describeError } from './describeError';
import { shouldIgnoreError } from './ignore';
import { createRateLimiter, localFingerprint } from './rateLimit';
import { routePattern } from './routePattern';
import { createTransport } from './transport';
import type { EventEnvironment, HttpCall, ReporterConfig, ReportInput, Transport } from './types';

export type { HttpCall, ReporterConfig, ReportInput } from './types';

function defaultGetRoute(): string {
  if (typeof window === 'undefined') return '';

  const nextData = (window as { __NEXT_DATA__?: { page?: string } }).__NEXT_DATA__;

  return nextData?.page ?? window.location.pathname;
}

function defaultConfig(): ReporterConfig {
  return {
    endpoint: null,
    release: 'dev',
    getRoute: defaultGetRoute,
    getToken: () => null,
    ignoreEndpoints: [],
  };
}

let config: ReporterConfig = defaultConfig();
let transport: Transport | null = null;
let transportEndpoint: string | null = null;
let pageLeaving = false;
const limiter = createRateLimiter();

function resolveEndpoint(): string | null {
  if (typeof config.endpoint === 'function') return config.endpoint();

  return config.endpoint;
}

function getTransport(): Transport | null {
  const endpoint = resolveEndpoint();

  if (!endpoint) return null;

  if (!transport || transportEndpoint !== endpoint) {
    transportEndpoint = endpoint;
    transport = createTransport({
      endpoint,
      getToken: () => {
        const token = config.getToken();

        config.onTokenReady?.(token);

        return token;
      },
      fetchImpl: config.fetchImpl,
      schedule: config.schedule,
      sleep: config.sleep,
      timeoutMs: config.timeoutMs,
      retryDelaysMs: config.retryDelaysMs,
    });
  }

  return transport;
}

/**
 * Configura el reporter de errores de cliente (`endpoint`, `release`, `getRoute`, `getToken`,
 * `onTokenReady`, etc.). Reinicia el transporte si cambia el endpoint o sus opciones.
 */
export function configureReporter(next: Partial<ReporterConfig>): void {
  config = { ...config, ...next };
  transport = null;
  transportEndpoint = null;
}

/** Marca si la página está saliendo (`pagehide` -> `true`, `pageshow` -> `false`). */
export function markPageLeaving(leaving: boolean): void {
  pageLeaving = leaving;
}

/** Habilitado solo en navegador, salvo que `config.isEnabled` indique otra cosa. */
export function isReportingEnabled(): boolean {
  if (config.isEnabled) return config.isEnabled();

  return typeof window !== 'undefined';
}

function readEnvironment(): EventEnvironment {
  return {
    now: new Date(),
    release: config.release,
    route: config.getRoute(),
    url: typeof window !== 'undefined' ? window.location.href : '',
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    viewport: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '0x0',
    locale: typeof navigator !== 'undefined' ? navigator.language : '',
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    breadcrumbs: breadcrumbs.snapshot(),
  };
}

/** Reporta un error de forma síncrona, deduplicada y segura (nunca lanza excepciones). */
export function reportError(input: ReportInput): void {
  try {
    if (!isReportingEnabled()) return;

    const activeTransport = getTransport();
    if (!activeTransport) return;

    const described = describeError(input.error);
    const name = input.name ?? described.name;
    const message = input.message ?? described.message;

    if (shouldIgnoreError({ name, message, stack: described.stack, filename: input.filename })) return;

    const env = readEnvironment();
    const fingerprint = input.http
      ? `${input.http.method}\u001f${routePattern(input.http.endpoint)}\u001f${input.http.status}`
      : localFingerprint(name, message, env.route);

    if (!limiter.allow(fingerprint)) return;

    const event = buildEvent(input, env);

    if (event) activeTransport.enqueue(event);
  } catch {
    // Reportar un error nunca debe lanzar otro.
  }
}

/** Reporta un error capturado por un Error Boundary adjuntando el component stack. */
export function reportRenderError(error: unknown, componentStack?: string | null): void {
  try {
    const described = describeError(error);
    const stack = componentStack
      ? `${described.stack.slice(0, 3500)}\n\nComponent stack:${componentStack.slice(0, 2000)}`
      : described.stack;

    reportError({ kind: 'render_error', error: { name: described.name, message: described.message, stack } });
  } catch {
    // Nunca lanza.
  }
}

function endpointOf(url: string): string {
  try {
    const path = /^https?:\/\//i.test(url) ? new URL(url).pathname : `/${url.replace(/^\/+/, '').split('?')[0]}`;

    return routePattern(path);
  } catch {
    return '';
  }
}

function isIgnoredEndpoint(endpoint: string): boolean {
  const configured = resolveEndpoint();

  if (configured) {
    const reporterPath = endpointOf(configured);

    if (reporterPath && endpoint.includes(reporterPath)) return true;
  }

  return (config.ignoreEndpoints ?? []).some((pattern) => endpoint.includes(pattern));
}

/**
 * Registra una llamada HTTP como breadcrumb y reporta fallos 5xx o de red (ignorando 4xx,
 * el propio endpoint del reporter y cancelaciones al abandonar la página).
 */
export function trackHttpCall({ method, url, status, durationMs }: HttpCall): void {
  try {
    if (!isReportingEnabled()) return;

    const endpoint = endpointOf(url);

    if (!endpoint || isIgnoredEndpoint(endpoint)) return;

    const verb = String(method || 'GET').toUpperCase();

    breadcrumbs.add('http', { method: verb, endpoint, status: status ?? 0, duration_ms: Math.round(durationMs) });

    const serverError = status !== null && status >= 500;
    const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    const networkError = status === null && online && !pageLeaving;

    if (!serverError && !networkError) return;

    reportError({
      kind: 'http_error',
      name: serverError ? 'HttpError' : 'NetworkError',
      message: serverError ? `Request failed with status ${status}` : 'Request failed without a response',
      http: { method: verb, endpoint, status, duration_ms: durationMs },
    });
  } catch {
    // Nunca lanza.
  }
}

/** Vacía inmediatamente la cola pendiente (por ejemplo, al ocultarse la pestaña). */
export function flushReports(): void {
  try {
    transport?.flushNow();
  } catch {
    // Nunca lanza.
  }
}

/** Espera a que la cola del transporte activo termine de drenarse (útil en tests). */
export function waitForReportsIdle(): Promise<void> {
  return transport ? transport.idle() : Promise.resolve();
}

/** Restablece configuración, transporte, rate limiter y breadcrumbs (útil en tests). */
export function resetReporterForTests(): void {
  config = defaultConfig();
  transport = null;
  transportEndpoint = null;
  pageLeaving = false;
  limiter.reset();
  breadcrumbs.clear();
}
