import { actionsTour, reducerTour, selectActiveTourKey } from './slice';

describe('tourSlice', () => {
  it('starts, replaces, stops, and resets active tour key', () => {
    let state = reducerTour(undefined, { type: '@@INIT' });
    expect(state.activeKey).toBeNull();
    expect(selectActiveTourKey({ tour: state })).toBeNull();

    state = reducerTour(state, actionsTour.startTour('dashboard-intro'));
    expect(state.activeKey).toBe('dashboard-intro');
    expect(selectActiveTourKey({ tour: state })).toBe('dashboard-intro');

    state = reducerTour(state, actionsTour.startTour('settings-walkthrough'));
    expect(state.activeKey).toBe('settings-walkthrough');

    state = reducerTour(state, actionsTour.stopTour());
    expect(state.activeKey).toBeNull();

    state = reducerTour(state, actionsTour.startTour('reports-tour'));
    state = reducerTour(state, actionsTour.cleanState());
    expect(state.activeKey).toBeNull();
  });
});
