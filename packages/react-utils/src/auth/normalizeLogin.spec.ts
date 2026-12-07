import normalizeLogin from './normalizeLogin';

describe('normalizeLogin', () => {
  it('strips all whitespace and lowercases the login identifier', () => {
    expect(normalizeLogin('  Ana.Perez@Example.COM  ')).toBe('ana.perez@example.com');
    expect(normalizeLogin('ana +tag\t@example.com\n')).toBe('ana+tag@example.com');
  });

  it('preserves plus tags and dots', () => {
    expect(normalizeLogin('user.name+alerts@example.com')).toBe('user.name+alerts@example.com');
  });
});
