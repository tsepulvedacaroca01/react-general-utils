import React from 'react';

import { actionsDrawer, reducerDrawer } from './slice';

describe('drawerSlice', () => {
  it('opens drawers with default right side or custom side', () => {
    const first = React.createElement('section', null, 'Details');
    const second = React.createElement('aside', null, 'Filters');

    let state = reducerDrawer(undefined, actionsDrawer.openDrawer(first));
    state = reducerDrawer(state, actionsDrawer.openDrawer(second, 'left'));

    expect(state.orderComponents).toHaveLength(2);
    const [firstKey, secondKey] = state.orderComponents;

    expect(state.components[firstKey]).toMatchObject({ open: true, side: 'right' });
    expect(state.components[secondKey]).toMatchObject({ open: true, side: 'left' });
  });

  it('closes and deletes drawers both by stack order and explicit key', () => {
    let state = reducerDrawer(undefined, actionsDrawer.openDrawer(React.createElement('div'), 'right'));
    state = reducerDrawer(state, actionsDrawer.openDrawer(React.createElement('div'), 'bottom'));
    const [firstKey, secondKey] = state.orderComponents;

    state = reducerDrawer(state, actionsDrawer.closeDrawer());
    expect(state.components[secondKey].open).toBe(false);
    expect(state.components[firstKey].open).toBe(true);

    state = reducerDrawer(state, actionsDrawer.deleteDrawer());
    expect(state.orderComponents).toEqual([firstKey]);

    state = reducerDrawer(state, actionsDrawer.deleteDrawer(firstKey));
    expect(state.orderComponents).toEqual([]);
    expect(state.components).toEqual({});
  });

  it('closes all drawers and cleans state', () => {
    let state = reducerDrawer(undefined, actionsDrawer.openDrawer(React.createElement('div')));
    state = reducerDrawer(state, actionsDrawer.openDrawer(React.createElement('div'), 'left'));

    state = reducerDrawer(state, actionsDrawer.closeAllDrawer());
    for (const key of state.orderComponents) {
      expect(state.components[key].open).toBe(false);
    }

    state = reducerDrawer(state, actionsDrawer.cleanState());
    expect(state).toEqual({ components: {}, orderComponents: [] });
  });
});
