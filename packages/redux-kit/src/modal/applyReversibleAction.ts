import type { MutationErrorMessages } from '../utils/handleErrors';
import { getMutationErrorMessage } from '../utils/handleErrors';

export type ReversibleMutationResponse = {
  data?: unknown;
  error?: unknown;
};

export const DEFAULT_UNDO_TOAST_MS = 5000;

export type ReversibleActionPromptOptions = {
  title: string;
  undoLabel: string;
  durationMs: number;
};

export type ApplyReversibleActionArgs = {
  /** Mutación que aplica el cambio reversible. */
  run: () => Promise<ReversibleMutationResponse>;
  /** Mensaje de éxito mostrado al aplicarse el cambio. */
  successTitle: string;
  /** Mutación opcional para revertir el cambio. */
  undo?: () => Promise<ReversibleMutationResponse>;
  /** Notificador de éxito simple (cuando no existe `undo` o tras deshacer). */
  onNotifySuccess?: (title: string) => void | Promise<unknown>;
  /** Notificador de error cuando falla la acción principal o el deshacer. */
  onNotifyError?: (message: string) => void | Promise<unknown>;
  /**
   * Presenta el aviso de éxito con opción de deshacer y resuelve `true` (o `{ isConfirmed: true }`)
   * si la persona usuaria solicitó revertir la acción.
   */
  onUndoPrompt?: (
    options: ReversibleActionPromptOptions,
  ) => Promise<boolean | { isConfirmed?: boolean }>;
  undoLabel?: string;
  undoneTitle?: string;
  undoDurationMs?: number;
  errorMessages?: MutationErrorMessages;
};

/**
 * Aplica de inmediato una acción reversible y ofrece un flujo desacoplado de deshacer
 * sin acoplar la librería a ningún sistema específico de toasts.
 */
export async function applyReversibleAction({
  run,
  successTitle,
  undo,
  onNotifySuccess,
  onNotifyError,
  onUndoPrompt,
  undoLabel = 'Deshacer',
  undoneTitle = 'Cambio deshecho',
  undoDurationMs = DEFAULT_UNDO_TOAST_MS,
  errorMessages,
}: ApplyReversibleActionArgs): Promise<'applied' | 'undone' | 'failed'> {
  const response = await run();

  if (response.error !== undefined) {
    void onNotifyError?.(getMutationErrorMessage(response.error, errorMessages));
    return 'failed';
  }

  if (undo == null || onUndoPrompt == null) {
    void onNotifySuccess?.(successTitle);
    return 'applied';
  }

  const promptResult = await onUndoPrompt({
    title: successTitle,
    undoLabel,
    durationMs: undoDurationMs,
  });

  const confirmed =
    typeof promptResult === 'boolean' ? promptResult : Boolean(promptResult?.isConfirmed);

  if (!confirmed) return 'applied';

  const undone = await undo();

  if (undone.error !== undefined) {
    void onNotifyError?.(getMutationErrorMessage(undone.error, errorMessages));
    return 'failed';
  }

  void onNotifySuccess?.(undoneTitle);
  return 'undone';
}

export default applyReversibleAction;
