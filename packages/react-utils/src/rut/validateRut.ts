import { normalizeRut } from './formatRut';

/** Valid Chilean RUT shape: 7 or 8 body digits with no leading zero (1.000.000 to 99.999.999). */
const RUT_SHAPE = /^[1-9]\d{6,7}-[0-9K]$/;

const FACTORS = [2, 3, 4, 5, 6, 7];

/** Computes the modulo-11 check digit (`'0'`–`'9'` or `'K'`) for a digit-only RUT body. */
export function getRutCheckDigit(body: string): string {
  let total = 0;

  for (let index = 0; index < body.length; index += 1) {
    total += Number(body[body.length - 1 - index]) * FACTORS[index % FACTORS.length];
  }

  const remainder = 11 - (total % 11);

  if (remainder === 11) return '0';
  if (remainder === 10) return 'K';

  return String(remainder);
}

/**
 * Validates a Chilean RUT (tolerating dots, hyphens, spaces, and lowercase `k`) with a 7- or
 * 8-digit body (1.000.000 to 99.999.999) and matching modulo-11 check digit.
 */
export default function validateRut(value: string | null | undefined): boolean {
  const normalized = normalizeRut(value);

  if (!RUT_SHAPE.test(normalized)) return false;

  const [body, digit] = normalized.split('-');

  return getRutCheckDigit(body) === digit;
}
