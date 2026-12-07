/**
 * @jest-environment jsdom
 */
import isShortcutBlocked from './isShortcutBlocked';

describe('isShortcutBlocked', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('allows plain key presses on non-typing elements', () => {
    const button = document.createElement('button');
    document.body.appendChild(button);
    const event = new KeyboardEvent('keydown', { key: 'k', bubbles: true });
    Object.defineProperty(event, 'target', { value: button });

    expect(isShortcutBlocked(event)).toBe(false);
  });

  it('blocks when modifier keys or repeat are active', () => {
    expect(isShortcutBlocked(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))).toBe(true);
    expect(isShortcutBlocked(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))).toBe(true);
    expect(isShortcutBlocked(new KeyboardEvent('keydown', { key: 'k', altKey: true }))).toBe(true);
    expect(isShortcutBlocked(new KeyboardEvent('keydown', { key: 'k', repeat: true }))).toBe(true);
  });

  it('blocks when typing inside an input or contenteditable element', () => {
    const input = document.createElement('input');
    document.body.appendChild(input);
    const event = new KeyboardEvent('keydown', { key: 'k', bubbles: true });
    Object.defineProperty(event, 'target', { value: input });

    expect(isShortcutBlocked(event)).toBe(true);
  });

  it('blocks when an active modal or alert overlay is present in the DOM', () => {
    document.body.innerHTML = '<div class="MuiModal-root"></div>';

    expect(isShortcutBlocked(new KeyboardEvent('keydown', { key: 'k' }))).toBe(true);

    document.body.innerHTML = '<div class="MuiModal-root MuiModal-hidden"></div>';

    expect(isShortcutBlocked(new KeyboardEvent('keydown', { key: 'k' }))).toBe(false);
  });
});
