/**
 * Copies `text` to the clipboard and returns whether it succeeded. Uses the async Clipboard API
 * with a fallback to a hidden `<textarea>` + `execCommand('copy')` mounted inside the active
 * `[role="dialog"]` (when present) so modal focus traps do not interfere.
 */
export default async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);

      return true;
    }
  } catch {
    // Fall through to the selection method.
  }

  if (typeof document === 'undefined') return false;

  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const host = previous?.closest('[role="dialog"]') ?? document.body;
  const field = document.createElement('textarea');

  field.value = text;
  field.setAttribute('readonly', '');
  field.setAttribute('aria-hidden', 'true');
  field.style.position = 'fixed';
  field.style.top = '0';
  field.style.left = '-9999px';
  field.style.opacity = '0';
  host.appendChild(field);
  field.select();

  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    host.removeChild(field);
    previous?.focus({ preventScroll: true });
  }
}
