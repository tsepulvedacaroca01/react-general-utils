import { createTheme } from '@mui/material/styles';

import { getSpotlightArrowColors, getSpotlightDim } from './spotlightColors';

const lightTheme = createTheme({ palette: { mode: 'light' } });
const darkTheme = createTheme({ palette: { mode: 'dark' } });

describe('spotlightColors', () => {
  it('returns dark black dim in dark mode and primary.dark dim in light mode', () => {
    expect(getSpotlightDim(darkTheme, 0.5)).toBe('rgba(0, 0, 0, 0.65)');
    expect(getSpotlightDim(lightTheme, 0.5)).toContain('rgba(');
  });

  it('returns arrow colors tailored to light and dark modes', () => {
    expect(getSpotlightArrowColors(lightTheme)).toEqual({
      fill: lightTheme.palette.common.white,
      stroke: lightTheme.palette.primary.main,
    });
    expect(getSpotlightArrowColors(darkTheme)).toEqual({
      fill: darkTheme.palette.primary.main,
      stroke: darkTheme.palette.common.black,
    });
  });
});
