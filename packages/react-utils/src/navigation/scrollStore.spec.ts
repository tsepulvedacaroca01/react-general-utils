/**
 * @jest-environment jsdom
 */
import { readScrollPosition, saveScrollPosition } from './scrollStore';

describe('scrollStore', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  it('saves and reads scroll position per href in sessionStorage', () => {
    expect(readScrollPosition('/orders')).toBeNull();

    saveScrollPosition('/orders', 350);
    expect(readScrollPosition('/orders')).toBe(350);

    saveScrollPosition('/orders', 0);
    expect(readScrollPosition('/orders')).toBeNull();
  });
});
