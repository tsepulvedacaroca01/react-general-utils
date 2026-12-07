import type { PaginationOrderType, PaginationType } from '../api/types/responses';

/**
 * Transforma una respuesta paginada DRF en una estructura normalizada con mapa por `pk` (`results_reduce`)
 * y arreglo de claves en orden (`order`).
 */
export function transformResponse<T, PK extends string | number = string>(
  response: PaginationType<T, PK>,
): PaginationOrderType<T, PK> {
  const resultsReduce = {} as Record<PK, { pk: PK } & T>;
  const order: PK[] = [];

  for (const item of response.results) {
    order.push(item.pk);
    resultsReduce[item.pk] = item;
  }

  return {
    ...response,
    order,
    results_reduce: resultsReduce,
  };
}

export default transformResponse;
