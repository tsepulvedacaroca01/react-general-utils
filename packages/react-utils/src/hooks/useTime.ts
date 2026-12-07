'use client';

import dayjs from 'dayjs';
import React from 'react';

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
