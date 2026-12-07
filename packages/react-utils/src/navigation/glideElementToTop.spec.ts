/**
 * @jest-environment jsdom
 */
import { glideElementToTop } from './glideElementToTop';

describe('glideElementToTop', () => {
  it('glides window toward the element offset and yields to cancellation', () => {
    const element = document.createElement('div');
    element.getBoundingClientRect = () => ({ top: 264 } as DOMRect);

    const scrollBy = jest.fn();
    Object.defineProperty(window, 'scrollBy', { configurable: true, value: scrollBy });

    const callbacks: FrameRequestCallback[] = [];
    window.requestAnimationFrame = jest.fn((cb) => {
      callbacks.push(cb);
      return callbacks.length;
    });
    window.cancelAnimationFrame = jest.fn();

    const cancel = glideElementToTop(element, { offset: 64, isBusy: () => false });
    callbacks[0](performance.now() + 16);

    expect(scrollBy).toHaveBeenCalled();
    cancel();
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
  });
});
