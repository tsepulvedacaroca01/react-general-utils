import createLazySweetAlert from './createLazySweetAlert';

/** Toast de éxito con carga diferida. */
export const SweetSuccessToast = createLazySweetAlert(async () => {
  const [{ default: Swal }, { default: withReactContent }] = await Promise.all([
    import('sweetalert2'),
    import('sweetalert2-react-content'),
  ]);

  return withReactContent(
    Swal.mixin({
      toast: true,
      position: 'top-end',
      icon: 'success',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      showCloseButton: true,
    }),
  );
});

/** Toast de error con carga diferida. */
export const SweetErrorToast = createLazySweetAlert(async () => {
  const [{ default: Swal }, { default: withReactContent }] = await Promise.all([
    import('sweetalert2'),
    import('sweetalert2-react-content'),
  ]);

  return withReactContent(
    Swal.mixin({
      toast: true,
      position: 'top-end',
      icon: 'error',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      showCloseButton: true,
    }),
  );
});

/** Dispara un toast de éxito con un mensaje breve. */
export function toastSuccess(title: string, text?: string) {
  return SweetSuccessToast.fire({ title, text });
}

/** Dispara un toast de error con un mensaje breve. */
export function toastError(title: string, text?: string) {
  return SweetErrorToast.fire({ title, text });
}
