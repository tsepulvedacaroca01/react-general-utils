import { isBoxTruncated } from './isElementTruncated';

const box = (scrollWidth: number, clientWidth: number, scrollHeight: number, clientHeight: number) => ({
  scrollWidth,
  clientWidth,
  scrollHeight,
  clientHeight,
});

describe('isBoxTruncated', () => {
  it('is false when content fits', () => {
    expect(isBoxTruncated(box(100, 100, 20, 20))).toBe(false);
  });

  it('is true when content is wider (ellipsis)', () => {
    expect(isBoxTruncated(box(180, 100, 20, 20))).toBe(true);
  });

  it('is true when content is taller (line-clamp)', () => {
    expect(isBoxTruncated(box(100, 100, 60, 40))).toBe(true);
  });

  it('ignores a one-pixel rounding difference', () => {
    expect(isBoxTruncated(box(101, 100, 21, 20))).toBe(false);
  });
});
