import type { PayloadAction } from '@reduxjs/toolkit';

export type MetricStateType = {
  values: Record<string, number>;
  metadata: Record<string, Record<string, unknown>>;
};

export type MetricSliceRootState = {
  metric?: MetricStateType;
};

export type SetMetricPayload = {
  key: string;
  value: number;
  metadata?: Record<string, unknown>;
};

export type UpdateMetricDeltaPayload = {
  key: string;
  delta?: number;
};

export type SetMetricAction = PayloadAction<SetMetricPayload>;
export type SetMetricsAction = PayloadAction<Record<string, number>>;
export type UpdateMetricDeltaAction = PayloadAction<UpdateMetricDeltaPayload>;
export type RemoveMetricAction = PayloadAction<string>;
