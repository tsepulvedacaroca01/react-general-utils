import type { MutationErrorMessages } from '../utils/handleErrors';
import { getMutationErrorMessage, isFetchBaseQueryError } from '../utils/handleErrors';

export type MutationResponse = {
  data?: unknown;
  error?: unknown;
};

export type SubmitModalMutationArgs = {
  /** Llamada de mutación RTK Query ya ligada a los valores del formulario. */
  run: () => Promise<MutationResponse>;
  /** Función `setStatus` de Formik para reflejar errores por campo y `__all__` en `<ModalFormError />`. */
  setStatus: (status: { errors: Record<string, unknown> }) => void;
  /** Título del aviso de éxito. */
  successTitle: string;
  /** Callback ejecutado tras el éxito (por ejemplo `closeModal`). */
  onSuccess: () => void;
  /** Notificador desacoplado de éxito (p. ej. toast o snackbar de la aplicación). */
  onNotifySuccess?: (title: string) => void | Promise<unknown>;
  /** Mensajes de error personalizables. */
  errorMessages?: MutationErrorMessages;
};

/**
 * Paso de envío compartido para modales con formulario: en éxito notifica y cierra;
 * ante un 400 distribuye errores por campo y expone un resumen accionable en `__all__`.
 */
export async function submitModalMutation({
  run,
  setStatus,
  successTitle,
  onSuccess,
  onNotifySuccess,
  errorMessages,
}: SubmitModalMutationArgs): Promise<boolean> {
  const response = await run();

  if (response.error === undefined) {
    void onNotifySuccess?.(successTitle);
    onSuccess();
    return true;
  }

  const { error } = response;
  const fieldErrors =
    isFetchBaseQueryError(error) && error.status === 400 && error.data && typeof error.data === 'object'
      ? error.data
      : {};

  setStatus({
    errors: {
      ...fieldErrors,
      __all__: getMutationErrorMessage(error, errorMessages),
    },
  });

  return false;
}

export default submitModalMutation;
