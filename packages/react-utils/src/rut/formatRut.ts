const RUT_JUNK = /[.\s-]/g;
const RUT_NOT_CHARS = /[^0-9kK]/g;

/** Maximum characters a Chilean RUT can have: up to 8 body digits plus the check digit. */
export const RUT_MAX_CHARS = 9;

/**
 * Canonical storage format: no dots or spaces, a hyphen before the uppercase check digit
 * (`12.345.678-k` → `12345678-K`). Leaves other characters intact so `validateRut` rejects them.
 */
export function normalizeRut(input: string | null | undefined): string {
  const cleaned = (input ?? '').replace(RUT_JUNK, '').toUpperCase();

  if (cleaned.length < 2) return cleaned;

  return `${cleaned.slice(0, -1)}-${cleaned.slice(-1)}`;
}

/**
 * Strips non-RUT characters, uppercases `K`, removes any non-trailing `K`, and caps at
 * {@link RUT_MAX_CHARS} characters.
 */
export function cleanRutChars(input: string | null | undefined): string {
  const chars = (input ?? '').replace(RUT_NOT_CHARS, '').toUpperCase();
  const withoutInnerK = chars.slice(0, -1).replace(/K/g, '') + chars.slice(-1);

  return withoutInnerK.slice(0, RUT_MAX_CHARS);
}

/**
 * Formats a Chilean RUT for display and live input (`12.345.678-5`), treating the last
 * character as the check digit and grouping the body in thousands.
 */
export function formatRut(input: string | null | undefined): string {
  const chars = cleanRutChars(input);

  if (chars.length < 2) return chars;

  const body = chars.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `${body}-${chars.slice(-1)}`;
}

export default formatRut;
