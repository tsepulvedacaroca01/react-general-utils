import validateRut from './validateRut';

export const RUT_REQUIRED_MESSAGE = 'Ingresa el RUT.';
export const RUT_INVALID_MESSAGE = 'El RUT no es válido: revisa el número y el dígito verificador.';

export type RutErrorOptions = {
  /** When `false` an empty value is allowed (only non-empty values are validated). Default `true`. */
  required?: boolean;
};

/**
 * Returns the validation error message for a RUT field, or `''` when valid.
 * Shares copy with `rutSchema` for fields validated outside Yup.
 */
export function rutErrorMessage(value: string | null | undefined, { required = true }: RutErrorOptions = {}): string {
  if (!value || !value.trim()) return required ? RUT_REQUIRED_MESSAGE : '';

  return validateRut(value) ? '' : RUT_INVALID_MESSAGE;
}

export default rutErrorMessage;
