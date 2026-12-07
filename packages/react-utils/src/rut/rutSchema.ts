import * as yup from 'yup';

import { RUT_INVALID_MESSAGE, RUT_REQUIRED_MESSAGE } from './rutError';
import validateRut from './validateRut';

export type RutSchemaOptions = {
  /** When `false` an empty value passes and only a typed RUT is validated. Default `true`. */
  required?: boolean;
};

/**
 * Yup schema for a Chilean RUT field (`rutSchema()` required, `rutSchema({ required: false })` optional).
 * Accepts dots, hyphens, spaces, and lowercase `k`; normalize with `normalizeRut` before sending to an API.
 */
export default function rutSchema({ required = true }: RutSchemaOptions = {}) {
  const base = yup
    .string()
    .trim()
    .test('rut', RUT_INVALID_MESSAGE, (value) => !value || validateRut(value));

  return required ? base.required(RUT_REQUIRED_MESSAGE) : base;
}
