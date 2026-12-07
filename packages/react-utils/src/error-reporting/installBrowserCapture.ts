import { breadcrumbs } from './breadcrumbs';
import { flushReports, markPageLeaving, reportError } from './reporter';
import type { ClickDescriptor } from './types';

export type { ClickDescriptor } from './types';

type ElementLike = {
  tagName?: string;
  id?: string;
  getAttribute?: (name: string) => string | null;
  closest?: (selector: string) => ElementLike | null;
};

const INTERACTIVE = 'button,a,input,select,textarea,summary,[role="button"],[role="menuitem"],[role="tab"],[data-testid]';

/**
 * Describe el objetivo de un clic sin capturar texto visible (solo etiqueta, `id` y `data-testid`)
 * para preservar la privacidad del usuario.
 */
export function describeClickTarget(target: unknown): ClickDescriptor | null {
  try {
    const start = target as ElementLike | null;

    if (!start || typeof start.tagName !== 'string') return null;

    const element = (typeof start.closest === 'function' ? start.closest(INTERACTIVE) : null) ?? start;
    const descriptor: ClickDescriptor = { tag: String(element.tagName).toLowerCase() };

    if (element.id) descriptor.id = String(element.id);

    const testid = element.getAttribute?.('data-testid');

    if (testid) descriptor.testid = testid;

    return descriptor;
  } catch {
    return null;
  }
}

type EventTargetLike = Pick<Window, 'addEventListener' | 'removeEventListener'>;
type DocumentLike = Pick<Document, 'addEventListener' | 'removeEventListener' | 'visibilityState'>;

/** Conecta los listeners globales de errores, rechazos no manejados, clics y visibilidad al reporter. */
export function installBrowserCapture(win: EventTargetLike, doc: DocumentLike): () => void {
  function handleError(event: ErrorEvent) {
    reportError({
      kind: 'exception',
      error: event.error ?? { name: 'Error', message: event.message },
      filename: event.filename,
    });
  }

  function handleRejection(event: PromiseRejectionEvent) {
    reportError({ kind: 'unhandled_rejection', error: event.reason });
  }

  function handleClick(event: MouseEvent) {
    const descriptor = describeClickTarget(event.target);

    if (descriptor) breadcrumbs.add('click', descriptor);
  }

  function handleHide() {
    markPageLeaving(true);
    flushReports();
  }

  function handleShow() {
    markPageLeaving(false);
  }

  function handleVisibility() {
    if (doc.visibilityState === 'hidden') flushReports();
  }

  win.addEventListener('error', handleError);
  win.addEventListener('unhandledrejection', handleRejection);
  win.addEventListener('pagehide', handleHide);
  win.addEventListener('pageshow', handleShow);
  doc.addEventListener('click', handleClick, { capture: true, passive: true });
  doc.addEventListener('visibilitychange', handleVisibility);

  return () => {
    win.removeEventListener('error', handleError);
    win.removeEventListener('unhandledrejection', handleRejection);
    win.removeEventListener('pagehide', handleHide);
    win.removeEventListener('pageshow', handleShow);
    doc.removeEventListener('click', handleClick, { capture: true });
    doc.removeEventListener('visibilitychange', handleVisibility);
  };
}
