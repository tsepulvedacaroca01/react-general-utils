import type withReactContent from 'sweetalert2-react-content';

export type SweetAlertInstance = ReturnType<typeof withReactContent>;

export type LazySweetAlert = {
  fire: SweetAlertInstance['fire'];
  close: (...args: Parameters<SweetAlertInstance['close']>) => void;
  showLoading: () => void;
  getInput: () => HTMLInputElement | null;
  preload: () => Promise<void>;
};

/**
 * Envuelve una instancia de SweetAlert2 + React Content cargada perezosamente mediante `import()`.
 * Evita incluir SweetAlert2 en el bundle inicial manteniendo exactamente la misma superficie API.
 */
export default function createLazySweetAlert(
  load: () => Promise<SweetAlertInstance>,
): LazySweetAlert {
  let instance: SweetAlertInstance | null = null;
  let loading: Promise<SweetAlertInstance> | null = null;

  const ready = (): Promise<SweetAlertInstance> => {
    if (instance) return Promise.resolve(instance);

    loading ??= load().then((loaded) => {
      instance = loaded;

      return loaded;
    });

    return loading;
  };

  return {
    fire: ((...args: Parameters<SweetAlertInstance['fire']>) =>
      ready().then((swal) => swal.fire(...args))) as SweetAlertInstance['fire'],
    close: (...args: Parameters<SweetAlertInstance['close']>) => {
      void ready().then((swal) => swal.close(...args));
    },
    showLoading: () => {
      instance?.showLoading();
    },
    getInput: () => instance?.getInput() ?? null,
    preload: () => ready().then(() => undefined),
  };
}
