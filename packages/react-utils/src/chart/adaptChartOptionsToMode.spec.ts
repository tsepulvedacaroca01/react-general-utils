import { getContrastRatio } from '@mui/material/styles';

import { adaptChartOptionsToMode, GRAPHIC_CONTRAST } from './adaptChartOptionsToMode';

describe('adaptChartOptionsToMode', () => {
  it('returns the exact same reference in light mode', () => {
    const options = { colors: ['#0f172a'], plotOptions: { bar: { borderColor: '#ffffff' } } };

    expect(adaptChartOptionsToMode(options, { mode: 'light', paper: '#ffffff' })).toBe(options);
  });

  it('replaces white borders with dark paper and lifts low-contrast series colors without touching style.color', () => {
    const paper = '#1a2336';
    const options = {
      colors: ['#0f172a', '#95d5b2'],
      plotOptions: {
        bar: {
          borderColor: '#ffffff',
          dataLabels: { style: { color: '#0f172a' } },
        },
      },
      series: [{ color: '#0f172a', data: [1, 2, 3] }],
    };

    const adapted = adaptChartOptionsToMode(options, { mode: 'dark', paper });

    expect(adapted.plotOptions.bar.borderColor).toBe(paper);
    expect(adapted.plotOptions.bar.dataLabels.style.color).toBe('#0f172a');
    expect(getContrastRatio(adapted.colors[0], paper)).toBeGreaterThanOrEqual(GRAPHIC_CONTRAST);
    expect(adapted.colors[1]).toBe('#95d5b2');
    expect(getContrastRatio(adapted.series[0].color, paper)).toBeGreaterThanOrEqual(GRAPHIC_CONTRAST);
    expect(adapted.series[0].data).toBe(options.series[0].data);
  });
});
