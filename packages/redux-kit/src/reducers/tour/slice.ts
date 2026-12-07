import { createSlice } from '@reduxjs/toolkit';

import type { StartTourAction, TourSliceRootState, TourStateType } from './types';

const initialState: TourStateType = {
  activeKey: null,
};

export const tourSlice = createSlice({
  name: 'tour',
  initialState,
  reducers: {
    cleanState: () => ({ activeKey: null }),
    startTour: (state, { payload }: StartTourAction) => {
      state.activeKey = payload;
    },
    stopTour: (state) => {
      state.activeKey = null;
    },
  },
});

export const { reducer: reducerTour, actions: actionsTour } = tourSlice;

export const selectTourState = (state: TourSliceRootState): TourStateType =>
  state.tour ?? initialState;

export const selectActiveTourKey = (state: TourSliceRootState): string | null =>
  state.tour?.activeKey ?? null;

export default reducerTour;
