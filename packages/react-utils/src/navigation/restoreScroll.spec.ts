/**
 * @jest-environment jsdom
 */
import {
  APP_LOADING_ATTRIBUTE,
  consumeScrollRestoreRequest,
  isAppLoading,
  requestScrollRestore,
  restoreScrollWhenReady,
} from './restoreScroll';

describe('restoreScroll', () => {
  it('consumes a scroll restore request within TTL and expires afterwards', () => {
    requestScrollRestore(1000);
    expect(consumeScrollRestoreRequest(3000)).toBe(true);
    expect(consumeScrollRestoreRequest(3000)).toBe(false);

    requestScrollRestore(1000);
    expect(consumeScrollRestoreRequest(10_000)).toBe(false);
  });

  it('detects global loading attribute in DOM', () => {
    expect(isAppLoading()).toBe(false);
    const loader = document.createElement('div');
    loader.setAttribute(APP_LOADING_ATTRIBUTE, 'true');
    document.body.appendChild(loader);
    expect(isAppLoading()).toBe(true);
    loader.remove();
  });

  it('scrolls to target when page is tall enough and cancels cleanly', () => {
    const scrollTo = jest.fn();
    Object.defineProperty(window, 'scrollTo', { configurable: true, value: scrollTo });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 });
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 });

    const callbacks: FrameRequestCallback[] = [];
    window.requestAnimationFrame = jest.fn((cb) => {
      callbacks.push(cb);
      return callbacks.length;
    });
    window.cancelAnimationFrame = jest.fn();

    const cancel = restoreScrollWhenReady(400, () => false);
    callbacks[0](100);

    expect(scrollTo).toHaveBeenCalledWith({ top: 400, left: 0, behavior: 'instant' });
    cancel();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });
});
