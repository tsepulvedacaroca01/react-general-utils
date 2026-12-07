import type { MutationErrorMessages } from '../utils/handleErrors';
import { getMutationErrorMessage } from '../utils/handleErrors';
import type { ConfirmResult } from './ConfirmModal';

export type ConfirmMutationResponse = {
  data?: unknown;
  error?: unknown;
};

export type ToConfirmResultOptions = {
  /** Segunda línea opcional para el aviso de éxito. */
  detail?: string;
  /** Callback de notificación de éxito desacoplado de cualquier librería de toasts. */
  onSuccess?: (title: string, detail?: string) => void | Promise<unknown>;
  /** Mensajes de error personalizables. */
  errorMessages?: MutationErrorMessages;
};

/**
 * Adapta la respuesta de una mutación RTK Query al formato `ConfirmResult` esperado por `ConfirmModal`.
 * Acepta tanto `toConfirmResult(title, detail)` como `toConfirmResult(title, { detail, onSuccess, errorMessages })`.
 */
export function toConfirmResult(
  successTitle: string,
  detailOrOptions?: string | ToConfirmResultOptions,
): (response: ConfirmMutationResponse) => ConfirmResult {
  const options: ToConfirmResultOptions =
    typeof detailOrOptions === 'string'
      ? { detail: detailOrOptions }
      : (detailOrOptions ?? {});

  return (response: ConfirmMutationResponse): ConfirmResult => {
    if (response.error !== undefined) {
      return { error: getMutationErrorMessage(response.error, options.errorMessages) };
    }

    void options.onSuccess?.(successTitle, options.detail);

    return {};
  };
}

export default toConfirmResult;
