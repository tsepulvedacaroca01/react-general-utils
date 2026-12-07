'use client';

import React from 'react';

export type UseExpandableRowReturn = {
  expandedRowPk: string | null;
  toggleRow: (pk: string | number) => void;
  isExpanded: (pk: string | number) => boolean;
  closeAll: () => void;
};

/** Administra el estado de fila expandida (una fila a la vez) para `AdvancedTable`. */
function useExpandableRow(): UseExpandableRowReturn {
  const [expandedRowPk, setExpandedRowPk] = React.useState<string | null>(null);

  const toggleRow = React.useCallback((pk: string | number) => {
    const key = String(pk);
    setExpandedRowPk((prev) => (prev === key ? null : key));
  }, []);

  const isExpanded = React.useCallback(
    (pk: string | number) => expandedRowPk === String(pk),
    [expandedRowPk],
  );

  const closeAll = React.useCallback(() => setExpandedRowPk(null), []);

  return { expandedRowPk, toggleRow, isExpanded, closeAll };
}

export default useExpandableRow;
