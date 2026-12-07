'use client';

import React from 'react';

/** Ubicación actual de un filtro: barra horizontal (`bar`) o drawer móvil (`drawer`). */
export type FilterPlacement = 'bar' | 'drawer';

export const FilterPlacementContext = React.createContext<FilterPlacement>('bar');

export function useFilterPlacement(): FilterPlacement {
  return React.useContext(FilterPlacementContext);
}
