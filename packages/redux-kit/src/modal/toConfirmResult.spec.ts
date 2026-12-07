import toConfirmResult from './toConfirmResult';

describe('toConfirmResult', () => {
  it('returns empty object and notifies on success with string detail', () => {
    const handler = toConfirmResult('Elemento eliminado', 'Se actualizó el listado');
    expect(handler({ data: { ok: true } })).toEqual({});
  });

  it('invokes decoupled onSuccess callback when options object is provided', () => {
    const onSuccess = jest.fn();
    const handler = toConfirmResult('Etiqueta eliminada', {
      detail: 'Puedes crear una nueva cuando quieras.',
      onSuccess,
    });

    const result = handler({ data: {} });
    expect(result).toEqual({});
    expect(onSuccess).toHaveBeenCalledWith(
      'Etiqueta eliminada',
      'Puedes crear una nueva cuando quieras.',
    );
  });

  it('returns inline error message when mutation returns FetchBaseQueryError', () => {
    const onSuccess = jest.fn();
    const handler = toConfirmResult('Eliminado', { onSuccess });

    const result = handler({
      error: {
        status: 400,
        data: { detail: 'No se puede eliminar un registro en uso.' },
      },
    });

    expect(result).toEqual({ error: 'No se puede eliminar un registro en uso.' });
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
