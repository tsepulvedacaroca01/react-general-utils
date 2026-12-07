/** Respuesta paginada estándar de Django REST Framework. */
export type PaginationType<T, PK extends string | number = number> = {
  links: {
    next: string | null;
    previous: string | null;
  };
  page_size: number;
  num_pages: number;
  page: number;
  count: number;
  object_query?: { pk: PK } & T;
  results: ({ pk: PK } & T)[];
};

/** Respuesta paginada normalizada con índice por clave primaria y orden explícito. */
export type PaginationOrderType<T, PK extends string | number = string> = PaginationType<T, PK> & {
  results_reduce: Record<PK, { pk: PK } & T>;
  order: PK[];
};

/** Sobre estándar de eventos recibidos por WebSocket. */
export type WebSocketType<T> = {
  action: 'list' | 'patch' | 'create' | 'retrieve' | 'update' | 'delete';
  errors: unknown[];
  request_id: number | string;
  data?: T;
  response_status: number;
};

/** Payload genérico de JWT (compatible con SimpleJWT y claims extensibles por aplicación). */
export type JWTPayloadType = {
  token_type: 'access' | 'refresh';
  exp: number;
  iat: number;
  jti: string;
  user_id: string;
  permissions?: string[] | string;
  [claim: string]: unknown;
};
