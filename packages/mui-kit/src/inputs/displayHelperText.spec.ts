import displayHelperText from './displayHelperText';
import { describeFormErrors } from './FormErrorFocus';

describe('displayHelperText', () => {
  it('devuelve cadena vacía si no hay error y conserva cadenas planas sin traductor', () => {
    expect(displayHelperText(undefined)).toBe('');
    expect(displayHelperText('Campo obligatorio')).toBe('Campo obligatorio');
  });

  it('concatena arreglos y desenvuelve non_field_errors', () => {
    expect(displayHelperText(['Error 1', 'Error 2'])).toBe('Error 1 Error 2');
    expect(displayHelperText({ non_field_errors: ['Credenciales inválidas'] })).toBe(
      'Credenciales inválidas',
    );
  });

  it('soporta traductores funcionales y traductores estilo i18next', () => {
    const fnTranslator = (key: string, params?: Record<string, unknown>) =>
      `${key}:${String(params?.maxLength ?? '')}`;
    expect(displayHelperText('max', fnTranslator, { maxLength: 50 }, 'validation')).toBe(
      'validation.max:50',
    );

    const i18nTranslator = {
      exists: (key: string) => key === 'required',
      t: () => 'Este campo es requerido',
    };
    expect(displayHelperText('required', i18nTranslator)).toBe('Este campo es requerido');
    expect(displayHelperText('raw_message', i18nTranslator)).toBe('raw_message');
  });
});

describe('describeFormErrors', () => {
  it('redacta el anuncio accesible en singular y plural', () => {
    expect(describeFormErrors(1, 'Correo electrónico')).toBe(
      'No se pudo enviar: hay 1 campo con error. El primero es «Correo electrónico».',
    );
    expect(describeFormErrors(3, '')).toBe('No se pudo enviar: hay 3 campos con error.');
  });
});
