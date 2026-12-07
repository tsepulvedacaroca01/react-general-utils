import { createSlice } from '@reduxjs/toolkit';

import type {
  MetricSliceRootState,
  MetricStateType,
  RemoveMetricAction,
  SetMetricAction,
  SetMetricsAction,
  UpdateMetricDeltaAction,
} from './types';

const initialState: MetricStateType = {
  values: {},
  metadata: {},
};

export const metricSlice = createSlice({
  name: 'metric',
  initialState,
  reducers: {
    cleanState: () => ({ values: {}, metadata: {} }),
    setMetric: (state, { payload: { key, value, metadata } }: SetMetricAction) => {
      state.values[key] = value;
      if (metadata !== undefined) {
        state.metadata[key] = metadata;
      }
    },
    setMetrics: (state, { payload }: SetMetricsAction) => {
      for (const [key, value] of Object.entries(payload)) {
        state.values[key] = value;
      }
    },
    incrementMetric: (state, { payload: { key, delta = 1 } }: UpdateMetricDeltaAction) => {
      state.values[key] = (state.values[key] ?? 0) + delta;
    },
    decrementMetric: (state, { payload: { key, delta = 1 } }: UpdateMetricDeltaAction) => {
      state.values[key] = (state.values[key] ?? 0) - delta;
    },
    removeMetric: (state, { payload: key }: RemoveMetricAction) => {
      delete state.values[key];
      delete state.metadata[key];
    },
  },
});

export const { reducer: reducerMetric, actions: actionsMetric } = metricSlice;

export const selectMetricState = (state: MetricSliceRootState): MetricStateType =>
  state.metric ?? initialState;

export const selectMetricValue = (
  state: MetricSliceRootState,
  key: string,
  fallback = 0,
): number => state.metric?.values[key] ?? fallback;

export default reducerMetric;
