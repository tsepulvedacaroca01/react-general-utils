import {
  getErrorDetail,
  getMutationErrorMessage,
  isErrorWithMessage,
  isFetchBaseQueryError,
} from './handleErrors';

describe('handleErrors', () => {
  describe('type guards', () => {
    it('narrows FetchBaseQueryError objects', () => {
      expect(isFetchBaseQueryError({ status: 400, data: {} })).toBe(true);
      expect(isFetchBaseQueryError({ message: 'oops' })).toBe(false);
      expect(isFetchBaseQueryError(null)).toBe(false);
      expect(isFetchBaseQueryError('error')).toBe(false);
    });

    it('narrows objects with string message', () => {
      expect(isErrorWithMessage(new Error('boom'))).toBe(true);
      expect(isErrorWithMessage({ message: 'plain' })).toBe(true);
      expect(isErrorWithMessage({ message: 123 })).toBe(false);
      expect(isErrorWithMessage(undefined)).toBe(false);
    });
  });

  describe('getErrorDetail', () => {
    it('returns non-empty detail string from DRF error', () => {
      expect(getErrorDetail({ status: 404, data: { detail: 'Recurso no encontrado' } }, 'Fallback')).toBe(
        'Recurso no encontrado',
      );
    });

    it('returns fallback when detail is missing or blank', () => {
      expect(getErrorDetail({ status: 500, data: { detail: '   ' } }, 'Fallback')).toBe('Fallback');
      expect(getErrorDetail(new Error('network'), 'Fallback')).toBe('Fallback');
    });
  });

  describe('getMutationErrorMessage', () => {
    it('prioritizes __all__ over detail', () => {
      expect(
        getMutationErrorMessage({
          status: 400,
          data: { __all__: ['Error global 1.', 'Error global 2.'], detail: 'Otro detalle' },
        }),
      ).toBe('Error global 1. Error global 2.');
    });

    it('returns detail when __all__ is absent', () => {
      expect(
        getMutationErrorMessage({
          status: 409,
          data: { detail: 'El registro ya existe.' },
        }),
      ).toBe('El registro ya existe.');
    });

    it('returns forbidden message for 403 without detail', () => {
      expect(getMutationErrorMessage({ status: 403, data: {} })).toBe(
        'No tienes permiso para hacer esto.',
      );
    });

    it('extracts first field validation message on 400 ignoring machine codes', () => {
      expect(
        getMutationErrorMessage({
          status: 400,
          data: {
            code: 'invalid_payload',
            email: ['Ingresa un correo válido.'],
          },
        }),
      ).toBe('Ingresa un correo válido.');
    });

    it('falls back to validation message on 400 with empty body', () => {
      expect(getMutationErrorMessage({ status: 400, data: {} })).toBe(
        'Revisa los datos e inténtalo de nuevo.',
      );
    });

    it('supports custom localized messages', () => {
      expect(
        getMutationErrorMessage(
          { status: 403, data: {} },
          { forbidden: 'You do not have permission.' },
        ),
      ).toBe('You do not have permission.');
    });

    it('returns generic retry message for unknown or 500 errors', () => {
      expect(getMutationErrorMessage({ status: 500, data: null })).toContain(
        'No se pudo completar la acción',
      );
      expect(getMutationErrorMessage('unexpected')).toContain('No se pudo completar la acción');
    });
  });
});
