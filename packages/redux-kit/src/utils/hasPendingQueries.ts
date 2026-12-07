type QueryEntry = {
  status?: string;
};

type ApiSliceLike = {
  queries?: Record<string, QueryEntry | undefined>;
};

/**
 * Devuelve `true` mientras exista al menos una query de RTK Query en estado `pending`.
 * Acepta tanto el estado completo del store (indicando `reducerPath`) como el slice de API directamente.
 */
export function hasPendingQueries(
  state: Record<string, unknown> | ApiSliceLike | undefined | null,
  reducerPath = 'api',
): boolean {
  if (!state || typeof state !== 'object') return false;

  const candidate =
    reducerPath in state
      ? ((state as Record<string, unknown>)[reducerPath] as ApiSliceLike | undefined)
      : (state as ApiSliceLike);

  const queries = candidate?.queries;
  if (!queries || typeof queries !== 'object') return false;

  return Object.values(queries).some((query) => query?.status === 'pending');
}

export default hasPendingQueries;
