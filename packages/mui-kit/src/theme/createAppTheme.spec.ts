import { getContrastRatio } from '@mui/material/styles';

import {
  createAppTheme,
  createCachedThemeFactory,
  DEFAULT_DARK_PALETTE,
  DEFAULT_LIGHT_PALETTE,
} from './createAppTheme';
import {
  ensureContrast,
  mixHex,
  pastelBackground,
  readableColor,
  softChipColors,
  TEXT_CONTRAST,
  tintColor,
} from './readableColor';
import { toSxColor } from './typographyColor';

describe('createAppTheme', () => {
  it('construye un tema claro por defecto con paleta neutra y radio 12', () => {
    const theme = createAppTheme();

    expect(theme.palette.mode).toBe('light');
    expect(theme.palette.primary.main).toBe((DEFAULT_LIGHT_PALETTE.primary as { main: string }).main);
    expect(theme.shape.borderRadius).toBe(12);
    expect(theme.typography.h4.fontWeight).toBe(700);
  });

  it('construye un tema oscuro con variantes .dark legibles sobre background.paper', () => {
    const theme = createAppTheme({ mode: 'dark' });

    expect(theme.palette.mode).toBe('dark');
    expect(theme.palette.primary.main).toBe((DEFAULT_DARK_PALETTE.primary as { main: string }).main);

    const paper = theme.palette.background.paper;
    expect(getContrastRatio(theme.palette.error.dark, paper)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    expect(getContrastRatio(theme.palette.warning.dark, paper)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
    expect(getContrastRatio(theme.palette.success.dark, paper)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it('permite sobrescribir paleta, tipografía y borderRadius sin mutar los valores base', () => {
    const theme = createAppTheme({
      mode: 'light',
      lightPalette: { primary: { main: '#0f766e' } },
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      borderRadius: 8,
    });

    expect(theme.palette.primary.main).toBe('#0f766e');
    expect(theme.typography.fontFamily).toContain('Plus Jakarta Sans');
    expect(theme.shape.borderRadius).toBe(8);
  });

  it('cachea una instancia por modo en createCachedThemeFactory', () => {
    const getTheme = createCachedThemeFactory({ borderRadius: 10 });
    const light1 = getTheme('light');
    const light2 = getTheme('light');
    const dark1 = getTheme('dark');

    expect(light1).toBe(light2);
    expect(light1).not.toBe(dark1);
    expect(dark1.palette.mode).toBe('dark');
  });
});

describe('readableColor y contrast utilities', () => {
  const lightTheme = createAppTheme({ mode: 'light' });
  const darkTheme = createAppTheme({ mode: 'dark' });

  it('mezcla colores hexadecimales con mixHex', () => {
    expect(mixHex('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mixHex('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mixHex('not-a-hex', '#ffffff', 0.5)).toBe('not-a-hex');
  });

  it('garantiza contraste WCAG AA en modo oscuro sin alterar modo claro', () => {
    const darkNavy = '#102a43';
    expect(readableColor(lightTheme, darkNavy)).toBe(darkNavy);

    const adjusted = readableColor(darkTheme, darkNavy);
    expect(adjusted).not.toBe(darkNavy);
    expect(getContrastRatio(adjusted, darkTheme.palette.background.paper)).toBeGreaterThanOrEqual(
      TEXT_CONTRAST,
    );
  });

  it('mantiene fondos pastel en modo claro y los transforma en tinte en modo oscuro', () => {
    expect(pastelBackground(lightTheme, '#e3f2fd', '#1565c0')).toBe('#e3f2fd');
    expect(pastelBackground(darkTheme, '#e3f2fd', '#1565c0')).toContain('rgba(');
  });

  it('calcula colores consistentes en softChipColors y tintColor', () => {
    const lightChip = softChipColors(lightTheme, '#15803d', '#ecfdf5');
    const darkChip = softChipColors(darkTheme, '#15803d', '#ecfdf5');

    expect(lightChip.bgcolor).toBe('#ecfdf5');
    expect(darkChip.bgcolor).not.toBe('#ecfdf5');
    expect(tintColor(lightTheme, '#1d4ed8', 0.1)).toContain('rgba(');
    expect(ensureContrast('#ffffff', '#000000')).toBe('#ffffff');
  });
});

describe('toSxColor', () => {
  it('convierte nombres abreviados de MUI a rutas de tema válidas en sx', () => {
    expect(toSxColor(undefined)).toBeUndefined();
    expect(toSxColor('error')).toBe('error.main');
    expect(toSxColor('textSecondary')).toBe('text.secondary');
    expect(toSxColor('primary.dark')).toBe('primary.dark');
    expect(toSxColor('#334155')).toBe('#334155');
  });
});
