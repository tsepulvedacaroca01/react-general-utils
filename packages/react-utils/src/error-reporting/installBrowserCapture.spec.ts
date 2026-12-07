import { describeClickTarget, installBrowserCapture } from './installBrowserCapture';
import { breadcrumbs } from './breadcrumbs';
import { resetReporterForTests } from './reporter';

describe('error-reporting/installBrowserCapture', () => {
  beforeEach(() => {
    resetReporterForTests();
  });

  it('describes interactive ancestor without capturing text content', () => {
    const button = {
      tagName: 'BUTTON',
      id: 'save-btn',
      getAttribute: (name: string) => (name === 'data-testid' ? 'save-action' : null),
    };
    const icon = {
      tagName: 'SVG',
      closest: () => button,
    };

    expect(describeClickTarget(icon)).toEqual({
      tag: 'button',
      id: 'save-btn',
      testid: 'save-action',
    });
    expect(describeClickTarget(null)).toBeNull();
  });

  it('wires and removes listeners cleanly and records click breadcrumbs', () => {
    const winListeners = new Map<string, EventListener>();
    const docListeners = new Map<string, EventListener>();

    const win = {
      addEventListener: jest.fn((type: string, fn: EventListener) => winListeners.set(type, fn)),
      removeEventListener: jest.fn((type: string) => winListeners.delete(type)),
    } as unknown as Pick<Window, 'addEventListener' | 'removeEventListener'>;

    const doc = {
      visibilityState: 'visible' as DocumentVisibilityState,
      addEventListener: jest.fn((type: string, fn: EventListener) => docListeners.set(type, fn)),
      removeEventListener: jest.fn((type: string) => docListeners.delete(type)),
    } as unknown as Pick<Document, 'addEventListener' | 'removeEventListener' | 'visibilityState'>;

    const cleanup = installBrowserCapture(win, doc);
    docListeners.get('click')?.({ target: { tagName: 'A', id: 'nav-link' } } as unknown as Event);

    expect(breadcrumbs.snapshot()).toHaveLength(1);
    expect(breadcrumbs.snapshot()[0].data).toEqual({ tag: 'a', id: 'nav-link' });

    cleanup();
    expect(win.removeEventListener).toHaveBeenCalledTimes(4);
    expect(doc.removeEventListener).toHaveBeenCalledTimes(2);
  });
});
