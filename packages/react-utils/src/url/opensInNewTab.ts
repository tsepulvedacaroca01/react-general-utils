export type ModifierClickEvent = {
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

/**
 * Returns `true` when a click on an anchor will open in a new tab/window (modifier key held),
 * so callers can skip side effects that assume in-place navigation (e.g. closing a drawer).
 * Compatible with both React `MouseEvent` and native DOM `MouseEvent`.
 */
function opensInNewTab(event: ModifierClickEvent): boolean {
  return event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
}

export default opensInNewTab;
