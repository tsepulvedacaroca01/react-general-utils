import type { PayloadAction } from '@reduxjs/toolkit';

export type TourStateType = {
  /** Clave del tour actualmente activo, o `null` cuando no hay ningún tour en curso. */
  activeKey: string | null;
};

export type TourSliceRootState = {
  tour?: TourStateType;
};

export type StartTourAction = PayloadAction<string>;
