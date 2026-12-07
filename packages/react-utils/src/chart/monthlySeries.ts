import dayjs from 'dayjs';

/** Devuelve las claves `YYYY-MM-01` de los últimos `months` meses calendario, del más antiguo al actual. */
export const lastMonthKeys = (months: number, now = dayjs()): string[] =>
  Array.from({ length: months }, (_, index) =>
    now
      .startOf('month')
      .subtract(months - 1 - index, 'month')
      .format('YYYY-MM-01'),
  );

/**
 * Agrupa puntos mensuales (`{ month: 'YYYY-MM-01', ... }`) en una serie de longitud fija por
 * entidad alineada a los últimos `months` meses (`Map<entityId, (number | null)[]>`).
 * Usa `emptyValue = 0` para conteos o `null` para promedios/precios donde la línea debe cortarse.
 */
const monthlySeries = <TPoint extends { month: string }>(
  points: TPoint[],
  getId: (point: TPoint) => string,
  getValue: (point: TPoint) => number,
  months: number,
  emptyValue: number | null,
  now = dayjs(),
): Map<string, (number | null)[]> => {
  const keys = lastMonthKeys(months, now);
  const slotByMonth = new Map(keys.map((key, index) => [key, index]));
  const series = new Map<string, (number | null)[]>();

  points.forEach((point) => {
    const slot = slotByMonth.get(point.month);

    if (slot == null) return;

    const id = getId(point);
    const values = series.get(id) ?? keys.map(() => emptyValue);

    values[slot] = getValue(point);
    series.set(id, values);
  });

  return series;
};

export default monthlySeries;
