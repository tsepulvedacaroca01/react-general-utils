export type CleanDeepEmptyValuesOptions = {
  /** Also treat whitespace-only strings as empty (default `false`). */
  trimStrings?: boolean;
  /** Drop nested objects that become `{}` after cleaning (default `true`). */
  removeEmptyObjects?: boolean;
  /** Drop arrays that become `[]` after cleaning (default `false`). */
  removeEmptyArrays?: boolean;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value);

  return proto === Object.prototype || proto === null;
}

function isEmptyScalar(value: unknown, trimStrings: boolean): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return (trimStrings ? value.trim() : value) === '';

  return false;
}

/**
 * Recursively removes empty values (`undefined`, `null`, `''`) from form payloads before
 * submitting to an API, preserving meaningful falsy values (`0`, `false`) and non-plain objects
 * (`Date`, `File`, `Blob`). Returns a new structure without mutating `input`.
 */
export default function cleanDeepEmptyValues<T>(
  input: T,
  options: CleanDeepEmptyValuesOptions = {},
): T {
  const { trimStrings = false, removeEmptyObjects = true, removeEmptyArrays = false } = options;

  function clean(value: unknown): unknown {
    if (Array.isArray(value)) {
      const cleanedItems = value
        .map(clean)
        .filter((item) => !isEmptyScalar(item, trimStrings));

      return cleanedItems;
    }

    if (isPlainObject(value)) {
      const result: Record<string, unknown> = {};

      for (const [key, raw] of Object.entries(value)) {
        if (isEmptyScalar(raw, trimStrings)) continue;

        const cleaned = clean(raw);

        if (isEmptyScalar(cleaned, trimStrings)) continue;
        if (removeEmptyObjects && isPlainObject(cleaned) && Object.keys(cleaned).length === 0) continue;
        if (removeEmptyArrays && Array.isArray(cleaned) && cleaned.length === 0) continue;

        result[key] = cleaned;
      }

      return result;
    }

    return value;
  }

  return clean(input) as T;
}
