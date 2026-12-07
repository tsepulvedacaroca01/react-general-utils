/**
 * Keys of a validation error body that carry a machine-readable identifier rather than a
 * user-facing message (e.g. `{"address": ["Required."], "code": "address_required"}`).
 */
const NON_MESSAGE_KEYS = new Set(['code', 'error_code']);

/**
 * Extracts the first non-empty user-facing message from a field-keyed validation error body,
 * or `null` when none exists. Flattens arbitrarily nested arrays and skips machine error codes
 * regardless of key order.
 */
export function getFirstFieldErrorMessage(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;

  const message = Object.entries(data as Record<string, unknown>)
    .filter(([key]) => !NON_MESSAGE_KEYS.has(key))
    .flatMap(([, value]) => (Array.isArray(value) ? (value as unknown[]).flat(Infinity) : [value]))
    .find((value): value is string => typeof value === 'string' && value.trim() !== '');

  return message ?? null;
}

export default getFirstFieldErrorMessage;
