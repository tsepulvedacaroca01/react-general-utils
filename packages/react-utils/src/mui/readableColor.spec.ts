import { createTheme, getContrastRatio } from '@mui/material/styles';

import { ensureContrast, mixHex, pastelBackground, readableColor, softChipColors, tintColor } from './readableColor';

const DARK_PAPER = '#1a2336';
const lightTheme = createTheme({ palette: { mode: 'light' } });
const darkTheme = createTheme({ palette: { mode: 'dark', background: { paper: DARK_PAPER } } });

describe('readableColor', () => {
  it('mixes hex colors and ignores non-hex inputs', () => {
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(mixHex('#00677d', '#ffffff', 0)).toBe('#00677d');
    expect(mixHex('primary.main', '#ffffff', 0.5)).toBe('primary.main');
  });

  it('ensures minimum contrast on dark and light backgrounds', () => {
    expect(ensureContrast('#95d5b2', DARK_PAPER)).toBe('#95d5b2');
    expect(getContrastRatio(ensureContrast('#0f172a', DARK_PAPER), DARK_PAPER)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(ensureContrast('#ffe082', '#ffffff'), '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(ensureContrast('#333', DARK_PAPER), DARK_PAPER)).toBeGreaterThanOrEqual(4.5);
  });

  it('adapts readableColor, tintColor, softChipColors, and pastelBackground by theme mode', () => {
    expect(readableColor(lightTheme, '#00677d')).toBe('#00677d');
    expect(getContrastRatio(readableColor(darkTheme, '#00677d'), DARK_PAPER)).toBeGreaterThanOrEqual(4.5);

    expect(tintColor(lightTheme, '#00677d', 0.1)).toBe('rgba(0, 103, 125, 0.1)');
    expect(tintColor(darkTheme, '#95d5b2', 0.1)).toBe('rgba(149, 213, 178, 0.16)');

    expect(softChipColors(lightTheme, '#2e7d32', '#e8f5e9')).toEqual({
      color: '#2e7d32',
      bgcolor: '#e8f5e9',
      borderColor: 'rgba(46, 125, 50, 0.25)',
    });
    const darkChip = softChipColors(darkTheme, '#2e7d32', '#e8f5e9');
    expect(darkChip.bgcolor).not.toBe('#e8f5e9');
    expect(getContrastRatio(darkChip.color, DARK_PAPER)).toBeGreaterThanOrEqual(4.5);

    expect(pastelBackground(lightTheme, '#e3f2fd', '#1976d2')).toBe('#e3f2fd');
    expect(pastelBackground(darkTheme, '#e3f2fd', '#95d5b2')).toBe('rgba(149, 213, 178, 0.16)');
  });
});
