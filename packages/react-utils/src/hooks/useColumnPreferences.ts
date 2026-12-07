'use client';

import React from 'react';

import type { ColumnLayout, ColumnPreferenceRules, ConfigurableColumn } from '../tables/columnPreferences';
import { applyColumnPreferences, parseColumnPreferences, toColumnPreferences } from '../tables/columnPreferences';
import usePersistedPreference from './usePersistedPreference';

export type ColumnPreferencesState<Id extends string> = ColumnLayout<Id> & {
  toggle: (id: Id) => void;
  /** Mueve una columna configurable una posición arriba (`-1`) o abajo (`1`). */
  move: (id: Id, direction: -1 | 1) => void;
  /** Restablece el orden y visibilidad por defecto borrando lo guardado. */
  reset: () => void;
  /** Indica si la persona personalizó columnas respecto de los valores por defecto. */
  isCustomized: boolean;
};

/**
 * Gestiona y persiste en `localStorage` bajo `storageKey` qué columnas de una tabla son visibles
 * y en qué orden aparecen. `rules` debe ser estable (constante de módulo) para evitar recálculos.
 */
export default function useColumnPreferences<Id extends string>(
  storageKey: string,
  columns: readonly Id[],
  rules: ColumnPreferenceRules<Id>,
): ColumnPreferencesState<Id> {
  const [raw, setRaw] = usePersistedPreference<string>(storageKey, '', (value) => value);
  const preferences = React.useMemo(() => (raw ? parseColumnPreferences(raw) : null), [raw]);
  const layout = React.useMemo(
    () => applyColumnPreferences(columns, rules, preferences),
    [columns, rules, preferences],
  );

  const save = (configurable: ConfigurableColumn<Id>[]) => setRaw(JSON.stringify(toColumnPreferences(configurable)));

  const toggle = (id: Id) =>
    save(
      layout.configurable.map((column) =>
        column.id === id && column.canHide ? { ...column, visible: !column.visible } : column,
      ),
    );

  const move = (id: Id, direction: -1 | 1) => {
    const from = layout.configurable.findIndex((column) => column.id === id);
    const to = from + direction;

    if (from === -1 || to < 0 || to >= layout.configurable.length) return;

    const next = [...layout.configurable];

    [next[from], next[to]] = [next[to], next[from]];
    save(next);
  };

  return {
    ...layout,
    toggle,
    move,
    reset: () => setRaw(''),
    isCustomized: preferences !== null,
  };
}
