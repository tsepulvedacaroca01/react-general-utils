// Base type helpers for typed GraphQL/REST field selectors.
type UnionToIntersection<U> = (U extends unknown ? (k: U) => void : never) extends (
  k: infer I,
) => void
  ? I
  : never;

type UnwrapArray<T> = NonNullable<T> extends (infer U)[] ? U : NonNullable<T>;

/** Recursive field selector mirroring nested object/array shapes. */
export type FieldSelector<T> = (
  | keyof T
  | { [K in keyof T]?: FieldSelector<UnwrapArray<T[K]>> }
)[];

/** Picks a nested subset of `T` described by a `FieldSelector` tuple/schema while preserving optionality, readonly and nullability. */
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
