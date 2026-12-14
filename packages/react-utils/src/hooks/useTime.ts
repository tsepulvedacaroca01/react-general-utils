'use client';

import dayjs from 'dayjs';
import React from 'react';

export const MINUTE_TICK_MS = 60_000;

/** Devuelve la marca de tiempo actual como instancia de `dayjs`. */
export const getTime = (): dayjs.Dayjs => dayjs();

/**
 * Devuelve la hora actual como `dayjs.Dayjs` y actualiza el estado cada `refreshCycle` ms.
 */
export const useTime = (refreshCycle = 100): dayjs.Dayjs => {
  const [now, setNow] = React.useState(getTime);

  React.useEffect(() => {
    const intervalId = setInterval(() => setNow(getTime()), refreshCycle);

    return () => clearInterval(intervalId);
  }, [refreshCycle]);

  return now;
};

// Ticker compartido de 60 segundos para consumidores opt-in (p. ej. RelativeDate live)
// evitando crear un temporizador por fila en listas grandes.
const minuteListeners = new Set<() => void>();
let minuteIntervalId: ReturnType<typeof setInterval> | null = null;
let minuteVersion = 0;

function subscribeMinuteTick(listener: () => void): () => void {
  minuteListeners.add(listener);

  if (minuteListeners.size === 1 && minuteIntervalId === null) {
    minuteIntervalId = setInterval(() => {
      minuteVersion += 1;
      minuteListeners.forEach((cb) => cb());
    }, MINUTE_TICK_MS);
  }

  return () => {
    minuteListeners.delete(listener);

    if (minuteListeners.size === 0 && minuteIntervalId !== null) {
      clearInterval(minuteIntervalId);
      minuteIntervalId = null;
    }
  };
}

function noopSubscribe() {
  return () => {};
}

function getMinuteVersion() {
  return minuteVersion;
}

function getZero() {
  return 0;
}

/**
 * Suscripción compartida a un pulso cada 60 segundos.
 * Con `enabled = false` no registra intervalo alguno.
 */
export function useMinuteTick(enabled = true): number {
  return React.useSyncExternalStore(
    enabled ? subscribeMinuteTick : noopSubscribe,
    enabled ? getMinuteVersion : getZero,
    getZero,
  );
}
