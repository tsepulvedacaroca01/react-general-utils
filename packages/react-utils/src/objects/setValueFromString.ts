function deepClone<T>(value: T): T {
  if (typeof structuredClone === 'function') return structuredClone(value);

  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Returns a deep-cloned copy of `source` with `value` written at the dot-separated path
 * `stringAccess`, creating intermediate plain objects as needed. Returns `null` if `source` is falsy.
 */
const setValueFromString = <T extends Record<string, unknown>>(
  stringAccess: string,
  value: unknown,
  source: T | undefined | null,
): T | null => {
  if (!source) return null;

  const object = deepClone(source);
  let deepObject: Record<string, unknown> = object;
  const keys = stringAccess.split('.');

  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    const lastIndex = i === keys.length - 1;

    if (lastIndex) {
      deepObject[key] = value;
      break;
    }

    const next = deepObject[key];
    if (next === null || typeof next !== 'object' || Array.isArray(next)) {
      deepObject[key] = {};
    }

    deepObject = deepObject[key] as Record<string, unknown>;
  }

  return object;
};

export default setValueFromString;
