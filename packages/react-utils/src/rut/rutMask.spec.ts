import { maskRutInput } from './rutMask';

describe('maskRutInput', () => {
  it('formats while typing and keeps the caret at the end', () => {
    expect(maskRutInput('1', 1)).toEqual({ text: '1', caret: 1 });
    expect(maskRutInput('12', 2, '1')).toEqual({ text: '1-2', caret: 3 });
    expect(maskRutInput('1-23', 4, '1-2')).toEqual({ text: '12-3', caret: 4 });
    expect(maskRutInput('12.345.6789', 11, '12.345.678-9'.slice(0, 10))).toEqual({ text: '12.345.678-9', caret: 12 });
  });

  it('accepts k and K as the check digit and shows K', () => {
    expect(maskRutInput('7.000.013-k', 11, '7.000.013-')).toEqual({ text: '7.000.013-K', caret: 11 });
    expect(maskRutInput('7000013K', 8)).toEqual({ text: '7.000.013-K', caret: 11 });
  });

  it('pastes a RUT with or without format', () => {
    expect(maskRutInput('12.345.678-5', 12, '')).toEqual({ text: '12.345.678-5', caret: 12 });
    expect(maskRutInput('123456785', 9, '')).toEqual({ text: '12.345.678-5', caret: 12 });
    expect(maskRutInput('12345678-5', 10, '')).toEqual({ text: '12.345.678-5', caret: 12 });
    expect(maskRutInput(' 12.345.678-5 ', 14, '')).toEqual({ text: '12.345.678-5', caret: 12 });
  });

  it('drops non-RUT characters without moving the caret', () => {
    expect(maskRutInput('12a', 3, '1-2')).toEqual({ text: '1-2', caret: 3 });
    expect(maskRutInput('12.345.678-5x', 13, '12.345.678-5')).toEqual({ text: '12.345.678-5', caret: 12 });
  });

  it('cuts characters beyond the check digit', () => {
    expect(maskRutInput('12.345.678-59', 13, '12.345.678-5')).toEqual({ text: '12.345.678-5', caret: 12 });
  });

  it('keeps the caret among the digits when typing in the middle', () => {
    expect(maskRutInput('12.3945.678-5', 5, '12.345.678-5')).toEqual({ text: '12.394.567-8', caret: 5 });
  });

  it('keeps the caret in place when a digit is deleted in the middle', () => {
    expect(maskRutInput('12.35.678-5', 4, '12.345.678-5')).toEqual({ text: '1.235.678-5', caret: 4 });
  });

  it('deletes the digit to the left when backspace only removed a separator', () => {
    expect(maskRutInput('12345.678-5', 2, '12.345.678-5')).toEqual({ text: '1.345.678-5', caret: 1 });
    expect(maskRutInput('12', 1, '1-2')).toEqual({ text: '2', caret: 0 });
  });

  it('clears to empty', () => {
    expect(maskRutInput('', 0, '1')).toEqual({ text: '', caret: 0 });
  });

  it('handles out-of-range caret positions safely', () => {
    expect(maskRutInput('123', 99)).toEqual({ text: '12-3', caret: 4 });
    expect(maskRutInput('123', -4)).toEqual({ text: '12-3', caret: 0 });
  });
});
