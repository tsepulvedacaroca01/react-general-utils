import { getIn, setIn } from './objectPath';

describe('getIn', () => {
  const source = { rows: { rut: { marginTop: 4 } }, list: [{ a: 1 }] };

  it('follows the path', () => {
    expect(getIn(source, ['rows', 'rut', 'marginTop'])).toBe(4);
    expect(getIn(source, ['list', 0, 'a'])).toBe(1);
  });

  it('is undefined when a step is missing and does not throw on null', () => {
    expect(getIn(source, ['rows', 'title', 'marginTop'])).toBeUndefined();
    expect(getIn({ a: null }, ['a', 'b'])).toBeUndefined();
    expect(getIn(undefined, ['a'])).toBeUndefined();
  });
});

describe('setIn', () => {
  it('sets a nested value without mutating the original', () => {
    const source = { rows: { rut: { marginTop: 4 } } };
    const next = setIn(source, ['rows', 'rut', 'marginTop'], 8);

    expect(next).toEqual({ rows: { rut: { marginTop: 8 } } });
    expect(source.rows.rut.marginTop).toBe(4);
  });

  it('creates intermediate objects', () => {
    expect(setIn({}, ['border', 'width'], 2)).toEqual({ border: { width: 2 } });
    expect(setIn(undefined, ['a'], 1)).toEqual({ a: 1 });
  });

  it('keeps the identity of untouched siblings', () => {
    const source = { rows: { rut: { a: 1 }, title: { a: 2 } }, other: { z: 1 } };
    const next = setIn(source, ['rows', 'rut', 'a'], 9);

    expect(next.rows.title).toBe(source.rows.title);
    expect(next.other).toBe(source.other);
    expect(next.rows).not.toBe(source.rows);
  });

  it('returns the same reference when the value is already there', () => {
    const source = { a: { b: 1 } };

    expect(setIn(source, ['a', 'b'], 1)).toBe(source);
  });

  it('replaces everything on an empty path', () => {
    expect(setIn({ a: 1 }, [], 5)).toBe(5);
  });
});
