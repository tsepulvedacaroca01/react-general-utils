import { actionsMetric, reducerMetric, selectMetricValue } from './slice';

describe('metricSlice', () => {
  it('sets, batches, increments, decrements, removes, and cleans generic metrics', () => {
    let state = reducerMetric(undefined, { type: '@@INIT' });
    expect(selectMetricValue({ metric: state }, 'openTasks')).toBe(0);

    state = reducerMetric(
      state,
      actionsMetric.setMetric({
        key: 'openTasks',
        value: 10,
        metadata: { period: '7d' },
      }),
    );
    expect(state.values.openTasks).toBe(10);
    expect(state.metadata.openTasks).toEqual({ period: '7d' });

    state = reducerMetric(
      state,
      actionsMetric.setMetrics({ closedTasks: 4, pendingReviews: 2 }),
    );
    expect(selectMetricValue({ metric: state }, 'closedTasks')).toBe(4);
    expect(selectMetricValue({ metric: state }, 'pendingReviews')).toBe(2);

    state = reducerMetric(state, actionsMetric.incrementMetric({ key: 'openTasks' }));
    expect(state.values.openTasks).toBe(11);

    state = reducerMetric(state, actionsMetric.incrementMetric({ key: 'newCounter', delta: 5 }));
    expect(state.values.newCounter).toBe(5);

    state = reducerMetric(state, actionsMetric.decrementMetric({ key: 'openTasks', delta: 3 }));
    expect(state.values.openTasks).toBe(8);

    state = reducerMetric(state, actionsMetric.removeMetric('openTasks'));
    expect(state.values.openTasks).toBeUndefined();
    expect(state.metadata.openTasks).toBeUndefined();

    state = reducerMetric(state, actionsMetric.cleanState());
    expect(state).toEqual({ values: {}, metadata: {} });
  });
});
