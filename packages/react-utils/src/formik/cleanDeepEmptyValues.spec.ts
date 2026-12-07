import cleanDeepEmptyValues from './cleanDeepEmptyValues';

describe('cleanDeepEmptyValues', () => {
  it('removes null, undefined, and empty strings while preserving 0 and false', () => {
    const input = {
      name: 'Acme',
      notes: '',
      secondary: null,
      optional: undefined,
      count: 0,
      active: false,
    };

    expect(cleanDeepEmptyValues(input)).toEqual({
      name: 'Acme',
      count: 0,
      active: false,
    });
  });

  it('recursively cleans nested objects and drops objects that become empty', () => {
    const input = {
      profile: {
        firstName: 'Ana',
        middleName: '',
        address: { street: '', city: null },
      },
    };

    expect(cleanDeepEmptyValues(input)).toEqual({
      profile: { firstName: 'Ana' },
    });
  });

  it('cleans arrays and respects trimStrings / removeEmptyArrays options', () => {
    const input = {
      tags: ['a', '', null, '  '],
      emptyList: [null, ''],
      title: '   ',
    };

    expect(cleanDeepEmptyValues(input, { trimStrings: true, removeEmptyArrays: true })).toEqual({
      tags: ['a'],
    });
  });

  it('preserves Date instances and does not mutate the original object', () => {
    const createdAt = new Date('2026-10-14T00:00:00Z');
    const input = { createdAt, nested: { empty: '', keep: 'ok' } };

    const cleaned = cleanDeepEmptyValues(input);

    expect(cleaned).toEqual({ createdAt, nested: { keep: 'ok' } });
    expect(cleaned.createdAt).toBe(createdAt);
    expect(input.nested.empty).toBe('');
  });
});
