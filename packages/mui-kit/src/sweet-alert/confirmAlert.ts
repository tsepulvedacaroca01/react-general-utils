import type { SweetAlertOptions, SweetAlertResult } from 'sweetalert2';

import SweetAlertCustom from './swal';

export type ConfirmAlertOptions = {
  title: string;
  text?: string;
  html?: string;
  icon?: SweetAlertOptions['icon'];
  confirmButtonText?: string;
  cancelButtonText?: string;
  /** Permite cerrar con Escape o clic fuera (por defecto `true` en confirmaciones). */
  allowOutsideClick?: boolean;
  allowEscapeKey?: boolean;
};

/**
 * Abre un diálogo de confirmación estándar usando SweetAlert2 con carga diferida.
 * Devuelve `SweetAlertResult` (`result.isConfirmed` indica si el usuario confirmó).
 */
export async function confirmAlert({
  title,
  text,
  html,
  icon = 'warning',
  confirmButtonText = 'Confirmar',
  cancelButtonText = 'Cancelar',
  allowOutsideClick = true,
  allowEscapeKey = true,
}: ConfirmAlertOptions): Promise<SweetAlertResult> {
  return SweetAlertCustom.fire({
    icon,
    title,
    text,
    html,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    allowOutsideClick,
    allowEscapeKey,
  });
}

export default confirmAlert;
