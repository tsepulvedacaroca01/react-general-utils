import diffPermissions from './diffPermissions';

describe('diffPermissions', () => {
  it('computes added and removed permission keys', () => {
    expect(diffPermissions(['a', 'b'], ['b', 'c', 'd'])).toEqual({
      added: ['c', 'd'],
      removed: ['a'],
    });
  });

  it('returns empty arrays when both sets match regardless of order', () => {
    expect(diffPermissions(['a', 'b'], ['b', 'a'])).toEqual({
      added: [],
      removed: [],
    });
  });
});
