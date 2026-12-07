import { easeInOutCubic, getScrollDuration, getScrollTargetTop } from './animateScroll';

describe('animateScroll', () => {
  describe('easeInOutCubic', () => {
    it('starts at 0, ends at 1 and passes through the middle at 0.5', () => {
      expect(easeInOutCubic(0)).toBe(0);
      expect(easeInOutCubic(1)).toBe(1);
      expect(easeInOutCubic(0.5)).toBe(0.5);
    });

    it('is gentle at both ends and fast in the middle', () => {
      expect(easeInOutCubic(0.1)).toBeLessThan(0.1);
      expect(easeInOutCubic(0.9)).toBeGreaterThan(0.9);
    });

    it('clamps out-of-range progress to 0..1', () => {
      expect(easeInOutCubic(-3)).toBe(0);
      expect(easeInOutCubic(7)).toBe(1);
    });
  });

  describe('getScrollDuration', () => {
    it('does not animate when reduced motion is enabled', () => {
      expect(getScrollDuration(800, true)).toBe(0);
    });

    it('does not animate when there is nowhere to go', () => {
      expect(getScrollDuration(0, false)).toBe(0);
      expect(getScrollDuration(0.4, false)).toBe(0);
    });

    it('respects minimum and maximum duration bounds', () => {
      expect(getScrollDuration(50, false)).toBe(900);
      expect(getScrollDuration(700, false)).toBe(1050);
      expect(getScrollDuration(-700, false)).toBe(1050);
      expect(getScrollDuration(9000, false)).toBe(1600);
    });
  });

  describe('getScrollTargetTop', () => {
    const base = { containerTop: 100, scrollTop: 0, offset: 16, maxScrollTop: 1000 };

    it('leaves the target offset pixels below the top edge of the container', () => {
      expect(getScrollTargetTop({ ...base, targetTop: 600 })).toBe(484);
    });

    it('adds current scrollTop and clamps within [0, maxScrollTop]', () => {
      expect(getScrollTargetTop({ ...base, scrollTop: 200, targetTop: 300 })).toBe(384);
      expect(getScrollTargetTop({ ...base, targetTop: 5000 })).toBe(1000);
      expect(getScrollTargetTop({ ...base, targetTop: 105 })).toBe(0);
      expect(getScrollTargetTop({ ...base, maxScrollTop: 0, targetTop: 600 })).toBe(0);
    });
  });
});
