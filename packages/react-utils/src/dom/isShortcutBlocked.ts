const DEFAULT_OVERLAY_SELECTOR = '.MuiModal-root:not(.MuiModal-hidden), .swal2-container';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.isContentEditable ||
    target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]') !== null
  );
}

function hasOpenOverlay(overlaySelector: string): boolean {
  if (typeof document === 'undefined' || !overlaySelector) return false;

  return document.querySelector(overlaySelector) !== null;
}

/**
 * Returns `true` when a single-key shortcut should be ignored for a `keydown` event:
 * modifier held, key auto-repeating, user typing in an input/editable element, or an
 * active modal/drawer/alert overlay is open.
 */
export function isShortcutBlocked(
  event: KeyboardEvent,
  overlaySelector: string = DEFAULT_OVERLAY_SELECTOR,
): boolean {
  return (
    event.defaultPrevented ||
    event.repeat ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    isTypingTarget(event.target) ||
    hasOpenOverlay(overlaySelector)
  );
}

export default isShortcutBlocked;
