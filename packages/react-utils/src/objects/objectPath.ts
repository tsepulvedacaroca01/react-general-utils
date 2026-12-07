export type ObjectPath = readonly (string | number)[];

/** Reads the value at `path` in a nested object, or `undefined` when any step is missing. */
export function getIn(source: unknown, path: ObjectPath): unknown {
  return path.reduce<unknown>(
    (current, key) =>
      current !== null && typeof current === 'object'
        ? (current as Record<string | number, unknown>)[key]
        : undefined,
    source,
  );
}

/**
 * Returns a copy of `source` with `value` at `path`, cloning only objects along the path so
 * untouched siblings preserve referential identity (ideal for memoized UI trees).
 * Returns `source` unchanged when the value is already equal (`Object.is`).
 */
export function setIn<T>(source: T, path: ObjectPath, value: unknown): T {
  if (path.length === 0) return value as T;

  const [key, ...rest] = path;
  const current = (source !== null && typeof source === 'object' ? source : {}) as Record<string | number, unknown>;
  const next = setIn(current[key], rest, value);
  if (Object.is(next, current[key]) && key in current) return source;

  return { ...current, [key]: next } as T;
}
