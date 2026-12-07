import capitalize from './capitalize';
import foldText from './foldText';
import getInitials from './getInitials';
import replaceAll from './replaceAll';
import slugify from './slugify';
import truncateString from './truncateString';

describe('string utilities', () => {
  it('capitalizes the first character', () => {
    expect(capitalize('hola mundo')).toBe('Hola mundo');
    expect(capitalize('')).toBe('');
  });

  it('folds accents and case', () => {
    expect(foldText('Cañería Ñuñoa')).toBe('caneria nunoa');
  });

  it('derives initials from name or fallback', () => {
    expect(getInitials('Juan Pérez')).toBe('JP');
    expect(getInitials('ana')).toBe('A');
    expect(getInitials('', 'carlos soto')).toBe('CS');
    expect(getInitials(undefined, null)).toBe('?');
  });

  it('replaces all occurrences safely', () => {
    expect(replaceAll('a-b-c', '-', '_')).toBe('a_b_c');
    expect(replaceAll('', '-', '_')).toBe('');
  });

  it('slugifies accented text with underscores', () => {
    expect(slugify('Informe Técnico #2026!')).toBe('informe_tecnico_2026');
  });

  it('truncates long text with an ellipsis', () => {
    expect(truncateString('Hola mundo', 50)).toBe('Hola mundo');
    expect(truncateString('Hola mundo cruel', 10)).toBe('Hola mundo…');
  });
});
