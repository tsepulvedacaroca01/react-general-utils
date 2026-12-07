/** Reads a dot-separated path (e.g. `'user.profile.name'`) from `source`, returning `null` if missing. */
const getValueFromString = (
  stringAccess: string,
  source: Record<string, unknown> | undefined | null,
): unknown => {
  if (!source) return null;

  let current: unknown = source;
  const keys = stringAccess.split('.');

  for (let i = 0; i < keys.length; i += 1) {
    if (current === null || current === undefined || typeof current !== 'object') return null;
    current = (current as Record<string, unknown>)[keys[i]];
  }

  return current;
};

export default getValueFromString;
