export type TranslationTree = {
  readonly [key: string]: string | TranslationTree;
};

export type InterpolationValues = Record<string, unknown>;

export type TranslatorOptions = {
  language?: string;
};

export type Translator = {
  t: (key: string, interpolation?: InterpolationValues) => string;
  exists: (key: string) => boolean;
  language: string;
  useTranslation: () => { t: Translator['t']; i18n: Translator };
};

/**
 * Zero-dependency micro-i18n factory (~35 lines) supporting dotted keys (`auth.login.title`)
 * and `{{name}}` placeholder interpolation. Drop-in lightweight alternative to `i18next` +
 * `react-i18next` (~50 KB) for single-locale or static-dictionary frontends.
 */
export default function createTranslator(
  translations: TranslationTree,
  { language = 'es-CL' }: TranslatorOptions = {},
): Translator {
  function lookup(key: string): unknown {
    let node: unknown = translations;

    for (const part of key.split('.')) {
      node = node !== null && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined;
    }

    return node;
  }

  function exists(key: string): boolean {
    return typeof lookup(key) === 'string';
  }

  function t(key: string, interpolation: InterpolationValues = {}): string {
    const value = lookup(key);

    if (typeof value !== 'string') return key;

    return value.replace(/\{\{\s*(\w+)\s*\}\}/g, (_match, name: string) => String(interpolation[name] ?? ''));
  }

  const translator: Translator = {
    t,
    exists,
    language,
    useTranslation: () => ({ t, i18n: translator }),
  };

  return translator;
}
