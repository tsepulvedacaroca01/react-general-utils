import dayjs from 'dayjs';

import {
  DEFAULT_COUNTUP_COLORS,
  formatCountUpDisplay,
  rangeToSeconds,
  resolveCountUpColor,
} from './CountUp';
import { formatRemainingDeadline, resolveDeadlineSeverity } from './DeadlineChip';
import { getRelativeDateText } from './RelativeDate';

describe('CountUp helpers', () => {
  it('convierte rangos a segundos y selecciona el color por umbral', () => {
    expect(rangeToSeconds({ days: 0, hours: 1, minutes: 2, seconds: 3 })).toBe(3723);
    expect(resolveCountUpColor(600, DEFAULT_COUNTUP_COLORS)).toBe('success');
    expect(resolveCountUpColor(1800, DEFAULT_COUNTUP_COLORS)).toBe('warning');
    expect(resolveCountUpColor(4000, DEFAULT_COUNTUP_COLORS)).toBe('error');
  });

  it('formatea el tiempo transcurrido según el modo solicitado', () => {
    expect(formatCountUpDisplay(95, 'seconds', true)).toBe(95);
    expect(formatCountUpDisplay(95, 'minutes', true)).toBe('01:35');
    expect(formatCountUpDisplay(95, 'minutes', false)).toBe(1);
    expect(formatCountUpDisplay(3665, 'hours', true)).toBe('01:01:05');
    expect(formatCountUpDisplay(90061, 'days', true)).toBe('1 01:01:01');
  });
});

describe('DeadlineChip helpers', () => {
  it('clasifica severidades de plazo correctamente', () => {
    expect(resolveDeadlineSeverity(-10)).toBe('danger');
    expect(resolveDeadlineSeverity(3600)).toBe('warning');
    expect(resolveDeadlineSeverity(5 * 86_400)).toBe('success');
  });

  it('formatea el texto de tiempo restante', () => {
    const now = dayjs('2026-06-01T12:00:00Z');
    expect(formatRemainingDeadline(now.subtract(5, 'minute'), now)).toBe('Plazo vencido');
    expect(formatRemainingDeadline(now.add(20, 'second'), now)).toBe('Menos de 1 minuto');
    expect(formatRemainingDeadline(now.add(2, 'day').add(3, 'hour').add(15, 'minute'), now)).toBe(
      'Quedan 2d 3h 15m',
    );
  });
});

describe('RelativeDate helpers', () => {
  it('devuelve texto inmediato bajo 45 segundos y fecha corta pasados 30 días', () => {
    const now = dayjs('2026-06-15T12:00:00Z');

    expect(getRelativeDateText(now.subtract(10, 'second'), now)).toBe('hace un momento');
    expect(getRelativeDateText(now.add(10, 'second'), now)).toBe('en un momento');

    const oldDate = getRelativeDateText(now.subtract(60, 'day'), now);
    expect(oldDate).toMatch(/2026/);
  });
});
