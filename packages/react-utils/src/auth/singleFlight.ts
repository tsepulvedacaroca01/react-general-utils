const inFlight = new Map<string, Promise<unknown>>();

/**
 * Comparte una única ejecución en vuelo de `task` entre múltiples invocaciones concurrentes
 * con la misma clave `key`. Ideal para renovación de tokens donde el refresh token se invalida
 * en su primer uso.
 */
export function singleFlight<T>(key: string, task: () => Promise<T>): Promise<T> {
  const existing = inFlight.get(key) as Promise<T> | undefined;

  if (existing) return existing;

  const promise = task().finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, promise);

  return promise;
}
