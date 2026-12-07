// Utilidades de tipos para selectores de campos anidados y peticiones DRF / WebSocket.

type UnionToIntersection<U> = (U extends unknown ? (k: U) => void : never) extends (
  k: infer I,
) => void
  ? I
  : never;

type UnwrapArray<T> = NonNullable<T> extends (infer U)[] ? U : NonNullable<T>;

/** Selector recursivo de campos que refleja objetos y arreglos anidados. */
export type FieldSelector<T> = (
  | keyof T
  | { [K in keyof T]?: FieldSelector<UnwrapArray<T[K]>> }
)[];

/** Extrae un subconjunto anidado de `T` descrito por un esquema `FieldSelector`. */
export type PickFromSchema<T, TSchema> = UnionToIntersection<
  | (TSchema extends keyof T ? Pick<T, TSchema> : never)
  | (TSchema extends object
      ? {
          [K in keyof T as K extends keyof TSchema
            ? K
            : never]: TSchema[K & keyof TSchema] extends ReadonlyArray<infer SubSchema>
            ?
                | (NonNullable<T[K]> extends (infer ItemType)[]
                    ? PickFromSchema<ItemType, SubSchema>[]
                    : PickFromSchema<NonNullable<T[K]>, SubSchema>)
                | Extract<T[K], null | undefined>
            : never;
        }
      : never)
>;

/** Parámetros estándar de filtrado, paginación, búsqueda y proyección de campos para endpoints DRF. */
export type ParamsFilterType<T = unknown> =
  | {
      page?: number;
      page_size?: number;
      ordering?: string;
      search?: string;
      object_query?: string | number;
      query?: FieldSelector<T>;
      [key: string]: unknown;
    }
  | undefined;

/** Contrato estándar de peticiones sobre canales WebSocket basados en modelos. */
export type ParamsWebSocketTypes = {
  action:
    | 'retrieve'
    | 'subscribe_instance'
    | 'subscribe_to_model_activity'
    | 'unsubscribe_instance';
  pk: string | number;
  request_id: number | string;
};

/** Arreglo tipado para operaciones de actualización masiva por identificador. */
export type BulkUpdateType<T> = ({
  id: number | string;
} & T)[];
