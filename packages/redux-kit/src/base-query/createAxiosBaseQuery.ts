import type { BaseQueryApi, BaseQueryFn, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';

export type AxiosBaseQueryArgs = {
  url: string;
  method: AxiosRequestConfig['method'];
  body?: AxiosRequestConfig['data'];
  params?: AxiosRequestConfig['params'];
  headers?: Record<string, string>;
  contentType?: 'application/json' | 'multipart/form-data';
  withCredentials?: boolean;
  responseType?: AxiosRequestConfig['responseType'];
};

export type AxiosBaseQueryMeta = {
  status_code: number;
};

export type AxiosBaseQueryFn = BaseQueryFn<
  AxiosBaseQueryArgs,
  unknown,
  FetchBaseQueryError,
  Record<string, unknown>,
  AxiosBaseQueryMeta
>;

export type HttpCallTelemetry = {
  method: string;
  url: string;
  status: number | null;
  durationMs: number;
};

export type UnauthorizedContext = {
  error: AxiosError;
  accessToken?: string;
  baseURL?: string;
  refreshUrl?: string;
  api: BaseQueryApi;
};

export type ForbiddenErrorContext = {
  status: number;
  data: unknown;
  error: AxiosError;
  api: BaseQueryApi;
};

export type CreateAxiosBaseQueryOptions = {
  /** URL base fija o resolvedor dinámico (por ejemplo, según contexto SSR o tenant). */
  baseURL?: string | ((api: BaseQueryApi) => string | undefined);
  /** Ruta relativa del endpoint de refresh (usado por el flujo de refresh integrado o reenviado a `onUnauthorized`). */
  refreshUrl?: string;
  /** Cabecera `Accept-Language` enviada en cada petición (p. ej. `'es-CL'`). */
  locale?: string;
  /** Obtiene el token de acceso vigente para peticiones autenticadas. */
  getAccessToken?: (api: BaseQueryApi) => string | undefined | Promise<string | undefined>;
  /** Obtiene el refresh token cuando se utiliza el flujo integrado con `refreshUrl`. */
  getRefreshToken?: (api: BaseQueryApi) => string | undefined | Promise<string | undefined>;
  /** Notifica los nuevos tokens obtenidos tras un refresh automático con `refreshUrl`. */
  onTokenRefreshed?: (
    tokens: { access: string; refresh?: string },
    api: BaseQueryApi,
  ) => void | Promise<void>;
  /**
   * Callback ejecutado ante una respuesta `401` en peticiones autenticadas.
   * Si devuelve un nuevo token de acceso, la petición original se reintenta una vez con ese token.
   */
  onUnauthorized?: (
    context: UnauthorizedContext,
  ) => string | null | undefined | Promise<string | null | undefined>;
  /** Callback ejecutado ante una respuesta `403 Forbidden` (por ejemplo, restricciones de cuenta o permisos). */
  onForbiddenError?: (context: ForbiddenErrorContext) => void | Promise<void>;
  /** Hook de telemetría HTTP invocado al finalizar peticiones exitosas o fallidas (excluye cancelaciones). */
  onHttpCall?: (telemetry: HttpCallTelemetry) => void;
  /** Instancia de Axios personalizada (por defecto utiliza la instancia global `axios`). */
  axiosInstance?: AxiosInstance;
  /** Predicado opcional para determinar si un error HTTP corresponde a un token expirado renovable. */
  isTokenExpiredError?: (error: AxiosError) => boolean;
  /** Serializador personalizado para `params.query` (por defecto serializa selectores anidados `{a, b{c}}`). */
  serializeQuery?: (query: unknown) => string;
  /** Serializador personalizado de objetos a `FormData` para `multipart/form-data`. */
  toFormData?: (data: unknown) => FormData;
};

type QueryNode = string | Record<string, QueryNode[]>;

function defaultQueryToString(query: QueryNode[]): string {
  if (query.length === 0) return '{}';

  let result = '{';

  for (const node of query) {
    if (typeof node === 'string') {
      result += `${node}, `;
    } else if (node && typeof node === 'object') {
      for (const key of Object.keys(node)) {
        const nested = node[key];
        result += `${key}${Array.isArray(nested) ? defaultQueryToString(nested) : ''}, `;
      }
    }
  }

  return `${result.replace(/, $/, '')}}`;
}

function appendFormData(formData: FormData, value: unknown, prefix?: string): void {
  if (value === undefined || value === null) return;

  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    if (prefix) formData.append(prefix, value);
    return;
  }

  if (value instanceof Date) {
    if (prefix) formData.append(prefix, value.toISOString());
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const nextKey = prefix ? `${prefix}[${index}]` : String(index);
      appendFormData(formData, item, nextKey);
    });
    return;
  }

  if (typeof value === 'object') {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      const nextKey = prefix ? `${prefix}.${key}` : key;
      appendFormData(formData, nested, nextKey);
    }
    return;
  }

  if (prefix) {
    formData.append(prefix, String(value));
  }
}

function defaultToFormData(data: unknown): FormData {
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    return data;
  }

  const formData = new FormData();
  appendFormData(formData, data);
  return formData;
}

function defaultIsTokenExpiredError(error: AxiosError): boolean {
  if (error.response?.status !== 401) return false;
  const data = error.response.data as Record<string, unknown> | undefined;
  const code = data?.code;
  return code === undefined || code === 'token_not_valid';
}

function isAxiosLikeError(error: unknown): error is AxiosError {
  if (axios.isAxiosError(error)) return true;
  return (
    typeof error === 'object' &&
    error !== null &&
    ('isAxiosError' in error || 'response' in error)
  );
}

async function executeRequest(
  client: AxiosInstance,
  config: AxiosRequestConfig,
): Promise<AxiosResponse> {
  if (typeof client.request === 'function') {
    return client.request(config);
  }
  return (client as unknown as (cfg: AxiosRequestConfig) => Promise<AxiosResponse>)(config);
}

/**
 * Fábrica desacoplada de `baseQuery` para RTK Query sobre Axios.
 * Permite inyectar resolución de `baseURL`, tokens, refresh ante 401, manejo de 403 y telemetría HTTP
 * sin acoplarse a cookies, rutas ni lógica de dominio de una aplicación concreta.
 */
export function createAxiosBaseQuery(
  options: CreateAxiosBaseQueryOptions = {},
): AxiosBaseQueryFn {
  const {
    baseURL,
    refreshUrl,
    locale,
    getAccessToken,
    getRefreshToken,
    onTokenRefreshed,
    onUnauthorized,
    onForbiddenError,
    onHttpCall,
    axiosInstance,
    isTokenExpiredError = defaultIsTokenExpiredError,
    serializeQuery = (query) =>
      Array.isArray(query) ? defaultQueryToString(query as QueryNode[]) : String(query),
    toFormData = defaultToFormData,
  } = options;

  const client = axiosInstance ?? axios;

  const resolveRefreshToken = async (
    error: AxiosError,
    accessToken: string | undefined,
    resolvedBaseUrl: string | undefined,
    api: BaseQueryApi,
  ): Promise<string | null | undefined> => {
    if (onUnauthorized) {
      return onUnauthorized({
        error,
        accessToken,
        baseURL: resolvedBaseUrl,
        refreshUrl,
        api,
      });
    }

    if (refreshUrl && getRefreshToken) {
      const refresh = await getRefreshToken(api);
      if (!refresh) return null;

      const refreshResponse = await executeRequest(client, {
        baseURL: resolvedBaseUrl,
        url: refreshUrl,
        method: 'POST',
        data: { refresh },
      });

      const payload = refreshResponse.data as { access?: string; refresh?: string } | undefined;
      if (!payload?.access) return null;

      await onTokenRefreshed?.({ access: payload.access, refresh: payload.refresh }, api);
      return payload.access;
    }

    return null;
  };

  return async (
    {
      url,
      method,
      params,
      body,
      headers,
      contentType = 'application/json',
      withCredentials = true,
      responseType,
    },
    api,
  ) => {
    const resolvedBaseUrl = typeof baseURL === 'function' ? baseURL(api) : baseURL;
    const accessToken = withCredentials ? await getAccessToken?.(api) : undefined;
    const isFormData = contentType === 'multipart/form-data';

    const customParams = params ? { ...(params as Record<string, unknown>) } : undefined;
    if (customParams && customParams.query !== undefined) {
      customParams.query = serializeQuery(customParams.query);
    }

    const requestHeaders: Record<string, string> = {
      ...(client.defaults?.headers?.common as Record<string, string> | undefined),
      ...(locale ? { 'Accept-Language': locale } : {}),
      'Content-Type': contentType,
      Accept: responseType === 'blob' ? '*/*' : 'application/json',
      ...headers,
    };

    if (withCredentials && accessToken) {
      requestHeaders.Authorization = `Bearer ${accessToken}`;
    }

    const requestData = isFormData && body !== undefined ? toFormData(body) : body;
    const buildConfig = (overrideHeaders?: Record<string, string>): AxiosRequestConfig => ({
      baseURL: resolvedBaseUrl,
      url,
      method,
      data: requestData,
      params: customParams,
      headers: overrideHeaders ?? requestHeaders,
      ...(responseType ? { responseType } : {}),
      paramsSerializer: { indexes: isFormData ? null : true },
    });

    const startedAt = Date.now();
    const methodLabel = (method ?? 'GET').toString().toUpperCase();

    try {
      let response: AxiosResponse;

      try {
        response = await executeRequest(client, buildConfig());
      } catch (initialError) {
        if (!isAxiosLikeError(initialError)) {
          throw initialError;
        }

        const errorResponse = initialError.response;
        if (
          responseType === 'blob' &&
          errorResponse &&
          typeof Blob !== 'undefined' &&
          errorResponse.data instanceof Blob
        ) {
          try {
            errorResponse.data = JSON.parse(await errorResponse.data.text());
          } catch {
            // El cuerpo no es JSON: conservar el Blob original.
          }
        }

        if (withCredentials && isTokenExpiredError(initialError)) {
          const nextAccessToken = await resolveRefreshToken(
            initialError,
            accessToken,
            resolvedBaseUrl,
            api,
          );

          if (nextAccessToken) {
            response = await executeRequest(
              client,
              buildConfig({
                ...requestHeaders,
                Authorization: `Bearer ${nextAccessToken}`,
              }),
            );
          } else {
            throw initialError;
          }
        } else {
          throw initialError;
        }
      }

      onHttpCall?.({
        method: methodLabel,
        url,
        status: response.status,
        durationMs: Date.now() - startedAt,
      });

      return {
        data: response.data,
        meta: { status_code: response.status },
      };
    } catch (caughtError) {
      const axiosError = isAxiosLikeError(caughtError) ? caughtError : undefined;

      if (axiosError && axiosError.code !== 'ERR_CANCELED') {
        onHttpCall?.({
          method: methodLabel,
          url,
          status: axiosError.response?.status ?? null,
          durationMs: Date.now() - startedAt,
        });
      }

      if (axiosError && axiosError.response?.status === 403 && onForbiddenError) {
        await onForbiddenError({
          status: 403,
          data: axiosError.response.data,
          error: axiosError,
          api,
        });
      }

      const status = axiosError?.response?.status;
      const data =
        axiosError?.response?.data ??
        axiosError?.message ??
        (caughtError instanceof Error ? caughtError.message : null);

      const error: FetchBaseQueryError =
        typeof status === 'number'
          ? { status, data }
          : {
              status: 'CUSTOM_ERROR',
              error: typeof data === 'string' ? data : 'Request failed',
              data,
            };

      return { error };
    }
  };
}

export default createAxiosBaseQuery;
