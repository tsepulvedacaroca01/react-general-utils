import { searchDelayMs, toSearchTerm } from './useDebouncedSearchTerm';

describe('useDebouncedSearchTerm helpers', () => {
  it('uses shorter delay for single words and longer delay for phrases', () => {
    expect(searchDelayMs('codigo')).toBe(300);
    expect(searchDelayMs('varias palabras')).toBe(600);
  });

  it('trims and ignores terms shorter than 2 characters', () => {
    expect(toSearchTerm(' a ')).toBe('');
    expect(toSearchTerm('  ab  ')).toBe('ab');
  });
});
