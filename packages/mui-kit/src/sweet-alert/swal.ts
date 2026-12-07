import createLazySweetAlert from './createLazySweetAlert';

/** Instancia base de SweetAlert2 con carga diferida y foco accesible dentro de diálogos MUI. */
export const SweetAlertCustom = createLazySweetAlert(async () => {
  const [{ default: Swal }, { default: withReactContent }] = await Promise.all([
    import('sweetalert2'),
    import('sweetalert2-react-content'),
  ]);

  return withReactContent(
    Swal.mixin({
      confirmButtonText: 'Aceptar',
      reverseButtons: true,
      allowEscapeKey: false,
      allowOutsideClick: false,
      didOpen: () => {
        Swal.getInput()?.focus();
      },
    }),
  );
});

/** Muestra un modal de error de validación (HTTP 400). */
export const SweetAlertError400 = (
  text = 'Se han detectado errores en algunos campos del formulario.',
  title = 'Revisa los datos',
) =>
  SweetAlertCustom.fire({
    icon: 'error',
    title,
    text,
  });

/** Muestra un modal de error interno inesperado (HTTP 500). */
export const SweetAlertError500 = (
  text = 'Ocurrió un error interno en el sistema. Intenta nuevamente más tarde.',
  title = 'Error inesperado',
) =>
  SweetAlertCustom.fire({
    icon: 'error',
    title,
    text,
  });

/** Muestra un indicador de carga modal bloqueante. */
export const SweetAlertLoading = (html = 'Cargando…') =>
  SweetAlertCustom.fire({
    html,
    showCancelButton: false,
    showConfirmButton: false,
    didOpen: () => {
      SweetAlertCustom.showLoading();
    },
  });

/** Precarga SweetAlert2 cuando el navegador esté inactivo para eliminar latencia en el primer aviso. */
export function preloadSweetAlerts(extraPreloaders: Array<() => Promise<void>> = []): void {
  if (typeof window === 'undefined') return;

  const preload = () => {
    void SweetAlertCustom.preload();
    extraPreloaders.forEach((fn) => {
      void fn();
    });
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(preload, { timeout: 5000 });
  } else {
    setTimeout(preload, 2000);
  }
}

export default SweetAlertCustom;
