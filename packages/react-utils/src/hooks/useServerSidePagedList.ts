'use client';

import React from 'react';

/** Tamaño de página por defecto para listas/popovers con paginación diferida en servidor. */
export const SERVER_SIDE_FILTER_PAGE_SIZE = 10;

const SCROLL_LOAD_THRESHOLD_PX = 48;

export type ServerSidePage<T> = {
  results: T[];
  page: number;
  num_pages: number;
};

export type UseServerSidePagedListParams<T extends { pk: string }, Arg> = {
  /** Si el contenedor/popover está abierto: mientras está cerrado se omite la consulta. */
  open: boolean;
  /** Término de búsqueda con debounce: al cambiar se reinicia a la página 1. */
  search: string;
  /** Construye el argumento de consulta para una página dada. */
  buildQueryArg: (page: number) => Arg;
  /** Hook de consulta compatible con `(arg, { skip }) => { data, isFetching }`. */
  useQuery: (
    arg: Arg,
    options: { skip: boolean },
  ) => { data: ServerSidePage<T> | undefined; isFetching: boolean };
};

/**
 * Paginación por scroll infinito para filtros/listas remotas: consulta la página 1 al abrir o
 * buscar y acumula páginas sucesivas deduplicadas por `pk` al acercarse al final del scroll.
 */
export function useServerSidePagedList<T extends { pk: string }, Arg>({
  open,
  search,
  buildQueryArg,
  useQuery,
}: UseServerSidePagedListParams<T, Arg>) {
  const resetKey = `${open ? 1 : 0}:${search}`;
  const [trackedKey, setTrackedKey] = React.useState(resetKey);
  const [page, setPage] = React.useState(1);
  const [options, setOptions] = React.useState<T[]>([]);
  const [lastData, setLastData] = React.useState<ServerSidePage<T> | undefined>(undefined);

  if (resetKey !== trackedKey) {
    setTrackedKey(resetKey);
    setPage(1);
    setOptions([]);
    setLastData(undefined);
  }

  const { data, isFetching } = useQuery(buildQueryArg(page), { skip: !open });

  if (data !== lastData) {
    setLastData(data);

    if (data) {
      if (data.page === 1) {
        setOptions(data.results);
      } else {
        setOptions((prev) => {
          const existingPks = new Set(prev.map((item) => item.pk));
          const additions = data.results.filter((item) => !existingPks.has(item.pk));

          return additions.length ? [...prev, ...additions] : prev;
        });
      }
    }
  }

  const hasMore = Boolean(data && data.page < data.num_pages);
  const isFetchingMore = isFetching && page > 1;

  function handleScroll(event: React.UIEvent<HTMLDivElement>) {
    if (isFetching || !hasMore) return;

    const el = event.currentTarget;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < SCROLL_LOAD_THRESHOLD_PX;

    if (nearBottom) setPage((p) => p + 1);
  }

  return { options, isFetching, isFetchingMore, handleScroll };
}
