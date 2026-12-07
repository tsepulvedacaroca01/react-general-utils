import getValueFromString from './getValueFromString';
import queryToString from './queryToString';
import setValueFromString from './setValueFromString';

describe('getValueFromString', () => {
  it('reads shallow and deeply nested values', () => {
    const source = { user: { profile: { name: 'Ana', age: 0 } } };

    expect(getValueFromString('user.profile.name', source)).toBe('Ana');
    expect(getValueFromString('user.profile.age', source)).toBe(0);
  });

  it('returns null when source or intermediate keys are missing', () => {
    expect(getValueFromString('a.b', undefined)).toBeNull();
    expect(getValueFromString('a.b.c', { a: null })).toBeNull();
  });
});

describe('setValueFromString', () => {
  it('returns an immutable updated copy across multiple nesting levels', () => {
    const original = { a: { b: { c: 1 } }, keep: true };
    const updated = setValueFromString('a.b.c', 42, original);

    expect(updated).toEqual({ a: { b: { c: 42 } }, keep: true });
    expect(original.a.b.c).toBe(1);
  });

  it('creates missing intermediate objects and returns null for missing source', () => {
    expect(setValueFromString('x.y.z', 'ok', {})).toEqual({ x: { y: { z: 'ok' } } });
    expect(setValueFromString('x.y', 'ok', undefined)).toBeNull();
  });
});

describe('queryToString', () => {
  it('serializes flat and nested field lists', () => {
    expect(queryToString(['id', 'name'])).toBe('{id, name}');
    expect(queryToString(['id', { author: ['name', { org: ['slug'] }] }])).toBe(
      '{id, author{name, org{slug}}}',
    );
    expect(queryToString([])).toBe('{}');
  });
});
