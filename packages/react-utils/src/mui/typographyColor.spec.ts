import { toSxColor } from './typographyColor';

describe('toSxColor', () => {
  it('maps legacy MUI Typography color prop aliases to sx palette paths', () => {
    expect(toSxColor('primary')).toBe('primary.main');
    expect(toSxColor('error')).toBe('error.main');
    expect(toSxColor('textSecondary')).toBe('text.secondary');
    expect(toSxColor('textDisabled')).toBe('text.disabled');
  });

  it('passes theme paths, CSS colors, and undefined through unchanged', () => {
    expect(toSxColor('text.secondary')).toBe('text.secondary');
    expect(toSxColor('#334155')).toBe('#334155');
    expect(toSxColor(undefined)).toBeUndefined();
  });
});
