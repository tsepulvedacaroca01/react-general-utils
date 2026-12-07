import createTranslator from './createTranslator';

describe('createTranslator', () => {
  const dictionary = {
    common: {
      save: 'Guardar',
      greeting: 'Hola {{name}}, tienes {{ count }} avisos.',
    },
    nested: {
      deep: {
        label: 'Listo',
      },
    },
  } as const;

  it('resolves nested dotted keys and interpolates placeholders', () => {
    const i18n = createTranslator(dictionary);

    expect(i18n.language).toBe('es-CL');
    expect(i18n.t('common.save')).toBe('Guardar');
    expect(i18n.t('nested.deep.label')).toBe('Listo');
    expect(i18n.t('common.greeting', { name: 'Ana', count: 3 })).toBe('Hola Ana, tienes 3 avisos.');
  });

  it('replaces missing interpolation values with an empty string', () => {
    const i18n = createTranslator(dictionary);

    expect(i18n.t('common.greeting', { name: 'Ana' })).toBe('Hola Ana, tienes  avisos.');
  });

  it('falls back to returning the key when a path is missing or points to a branch', () => {
    const i18n = createTranslator(dictionary);

    expect(i18n.t('common.unknown')).toBe('common.unknown');
    expect(i18n.t('common')).toBe('common');
    expect(i18n.t('a.b.c.d')).toBe('a.b.c.d');
  });

  it('checks key existence only for leaf strings', () => {
    const i18n = createTranslator(dictionary);

    expect(i18n.exists('common.save')).toBe(true);
    expect(i18n.exists('common')).toBe(false);
    expect(i18n.exists('common.missing')).toBe(false);
  });

  it('exposes a react-i18next-compatible useTranslation helper and custom language', () => {
    const i18n = createTranslator(dictionary, { language: 'en-US' });
    const hookResult = i18n.useTranslation();

    expect(hookResult.i18n).toBe(i18n);
    expect(hookResult.i18n.language).toBe('en-US');
    expect(hookResult.t('common.save')).toBe('Guardar');
  });
});
