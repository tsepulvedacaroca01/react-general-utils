export type ErrorKind = 'exception' | 'unhandled_rejection' | 'render_error' | 'http_error';

export type BreadcrumbType = 'navigation' | 'click' | 'http' | 'console' | 'message';

export type Breadcrumb = {
  /** Marca de tiempo en milisegundos (epoch). */
  t: number;
  type: BreadcrumbType;
  data: Record<string, unknown>;
};

export type BreadcrumbBuffer = {
  add: (type: BreadcrumbType, data: Record<string, unknown>) => void;
  snapshot: () => Breadcrumb[];
  clear: () => void;
};

export type ErrorParts = {
  name: string;
  message: string;
  stack: string;
};

export type IgnorableError = {
  name?: string;
  message?: string;
  stack?: string;
  /** `ErrorEvent.filename`: origen del script reportado por el navegador. */
  filename?: string;
};

export type HttpInfo = {
  method: string;
  /** Ruta del endpoint; los identificadores se normalizan a `:id`. */
  endpoint: string;
  status: number | null;
  duration_ms: number;
};

export type ReportedEvent = {
  event_id: string;
  occurred_at: string;
  kind: ErrorKind;
  name: string;
  message: string;
  stack: string;
  release: string;
  route: string;
  url: string;
  http?: Omit<HttpInfo, 'status'> & { status?: number };
  client: {
    user_agent: string;
    viewport: string;
    locale: string;
    online: boolean;
  };
  breadcrumbs: Breadcrumb[];
};

export type EventInput = {
  kind: ErrorKind;
  /** Valor lanzado o rechazado (`Error`, string, objeto plano, etc.). */
  error?: unknown;
  /** Sobreescribe el nombre inferido de `error`. */
  name?: string;
  /** Sobreescribe el mensaje inferido de `error`. */
  message?: string;
  http?: HttpInfo;
};

export type EventEnvironment = {
  now: Date;
  release: string;
  route: string;
  url: string;
  userAgent: string;
  viewport: string;
  locale: string;
  online: boolean;
  breadcrumbs: Breadcrumb[];
  /** Generador UUID v4 inyectable para tests. */
  uuid?: () => string;
};

export type ReportInput = EventInput & {
  /** `ErrorEvent.filename`, usado para descartar ruido de extensiones. */
  filename?: string;
};

export type HttpCall = {
  method: string;
  /** Ruta relativa o URL absoluta de la llamada HTTP. */
  url: string;
  /** `null` cuando no hubo respuesta (error de red o timeout). */
  status: number | null;
  durationMs: number;
};

export type FetchLike = (input: string, init: RequestInit) => Promise<{ status: number; ok: boolean }>;

export type TransportOptions = {
  endpoint: string;
  /** Devuelve el token Bearer vigente, o `null` para enviar el reporte de forma anónima. */
  getToken: () => string | null;
  fetchImpl?: FetchLike;
  schedule?: (task: () => void) => void;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
  retryDelaysMs?: number[];
};

export type Transport = {
  enqueue: (event: unknown) => void;
  flushNow: () => void;
  idle: () => Promise<void>;
  size: () => number;
};

export type ReporterConfig = {
  /** URL (o función que resuelve la URL) del endpoint receptor de reportes de error. */
  endpoint: string | (() => string | null) | null;
  /** Versión o identificador de release incluido en cada evento (por defecto `'dev'`). */
  release: string;
  /** Patrón de ruta actual (`/orders/[id]`), nunca con identificadores sensibles sin normalizar. */
  getRoute: () => string;
  /** Devuelve el token Bearer actual, o `null` si no existe sesión activa. */
  getToken: () => string | null;
  /** Hook opcional invocado cada vez que el reporter resuelve un token listo para envío. */
  onTokenReady?: (token: string | null) => void;
  /** Subcadenas de endpoints que `trackHttpCall` debe ignorar para evitar bucles. */
  ignoreEndpoints?: readonly string[];
  /** Predicado opcional para habilitar/deshabilitar el envío. */
  isEnabled?: () => boolean;
  fetchImpl?: FetchLike;
  schedule?: (task: () => void) => void;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
  retryDelaysMs?: number[];
};

export type ClickDescriptor = {
  tag: string;
  id?: string;
  testid?: string;
};
