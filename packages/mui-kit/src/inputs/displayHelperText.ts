/** Traductor compatible con `createTranslator` de `react-utils` o instancias tipo `i18next`. */
export type ErrorTranslator =
  | ((key: string, interpolation?: Record<string, unknown>) => string)
  | {
      exists: (key: string) => boolean;
      t: (key: string, interpolation?: Record<string, unknown>) => unknown;
    };

/**
 * Normaliza un error de Formik/Yup o del servidor (cadena, arreglo o `{ non_field_errors }`)
 * a un texto legible para `helperText`, traduciéndolo si se provee `translator`.
 */
export function displayHelperText(
  textError: unknown,
  translator?: ErrorTranslator,
  interpolation: Record<string, unknown> = {},
  prefix = '',
): string {
  if (!textError) return '';

  if (Array.isArray(textError)) {
    return textError
      .map((item) => displayHelperText(item, translator, interpolation, prefix))
      .filter(Boolean)
      .join(' ');
  }

  if (typeof textError === 'object' && textError !== null && 'non_field_errors' in textError) {
    return displayHelperText(
      (textError as { non_field_errors: unknown }).non_field_errors,
      translator,
      interpolation,
      prefix,
    );
  }

  const raw = String(textError);

  if (!translator) return raw;

  if (typeof translator === 'function') {
    const prefixed = prefix ? `${prefix}.${raw}` : raw;
    return translator(prefixed, interpolation);
  }

  if (prefix && translator.exists(`${prefix}.${raw}`)) {
    return String(translator.t(`${prefix}.${raw}`, interpolation));
  }

  if (translator.exists(raw)) {
    return String(translator.t(raw, interpolation));
  }

  return raw;
}

export default displayHelperText;
