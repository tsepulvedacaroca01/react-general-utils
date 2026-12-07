import { getFirstFieldErrorMessage } from './getFirstFieldErrorMessage';

describe('getFirstFieldErrorMessage', () => {
  it('returns the first sentence of a field', () => {
    expect(getFirstFieldErrorMessage({ name: ['Este campo es obligatorio.'] })).toBe('Este campo es obligatorio.');
  });

  it('flattens nested lists', () => {
    expect(getFirstFieldErrorMessage({ is_active: [['Debe quedar al menos un administrador activo.']] })).toBe(
      'Debe quedar al menos un administrador activo.',
    );
  });

  it('returns the field message instead of the machine error code regardless of key order', () => {
    const message = 'Selecciona una dirección de facturación.';

    expect(getFirstFieldErrorMessage({ billing_address: [message], code: 'billing_address_required' })).toBe(message);
    expect(getFirstFieldErrorMessage({ code: 'billing_address_required', billing_address: [message] })).toBe(message);
    expect(
      getFirstFieldErrorMessage({ error_code: 'invalid', billing_address: ['Esos datos no están activos.'] }),
    ).toBe('Esos datos no están activos.');
  });

  it('returns null when only a machine code is present', () => {
    expect(getFirstFieldErrorMessage({ code: 'billing_address_required' })).toBeNull();
  });

  it('skips blanks, nested objects, and non-object bodies', () => {
    expect(getFirstFieldErrorMessage({ a: ['  '], b: { c: 'x' }, d: ['Texto.'] })).toBe('Texto.');
    expect(getFirstFieldErrorMessage(null)).toBeNull();
    expect(getFirstFieldErrorMessage('Bad Request')).toBeNull();
    expect(getFirstFieldErrorMessage(['x'])).toBeNull();
    expect(getFirstFieldErrorMessage({})).toBeNull();
  });
});
