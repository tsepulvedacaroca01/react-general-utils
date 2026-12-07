import React from 'react';

import { actionsModal, reducerModal } from './slice';

describe('modalSlice', () => {
  it('opens modals onto a stack, closes the top modal, and deletes it', () => {
    const first = React.createElement('div', null, 'First');
    const second = React.createElement('div', null, 'Second');

    let state = reducerModal(undefined, { type: '@@INIT' });
    expect(state.orderComponents).toEqual([]);

    state = reducerModal(state, actionsModal.openModal(first));
    state = reducerModal(state, actionsModal.openModal(second));
    expect(state.orderComponents).toHaveLength(2);

    const [firstKey, secondKey] = state.orderComponents;
    expect(state.components[firstKey].open).toBe(true);
    expect(state.components[secondKey].open).toBe(true);

    state = reducerModal(state, actionsModal.closeModal());
    expect(state.components[secondKey].open).toBe(false);
    expect(state.components[firstKey].open).toBe(true);

    state = reducerModal(state, actionsModal.deleteModal());
    expect(state.orderComponents).toEqual([firstKey]);
    expect(state.components[secondKey]).toBeUndefined();
  });

  it('supports closing and deleting a specific modal by key', () => {
    let state = reducerModal(undefined, actionsModal.openModal(React.createElement('div', null, 'A')));
    state = reducerModal(state, actionsModal.openModal(React.createElement('div', null, 'B')));

    const [firstKey, secondKey] = state.orderComponents;

    state = reducerModal(state, actionsModal.closeModal(firstKey));
    expect(state.components[firstKey].open).toBe(false);
    expect(state.components[secondKey].open).toBe(true);

    state = reducerModal(state, actionsModal.deleteModal(firstKey));
    expect(state.orderComponents).toEqual([secondKey]);
    expect(state.components[firstKey]).toBeUndefined();
  });

  it('closes all modals and resets state cleanly', () => {
    let state = reducerModal(undefined, actionsModal.openModal(React.createElement('span')));
    state = reducerModal(state, actionsModal.openModal(React.createElement('span')));

    state = reducerModal(state, actionsModal.closeAllModal());
    for (const key of state.orderComponents) {
      expect(state.components[key].open).toBe(false);
    }

    state = reducerModal(state, actionsModal.cleanState());
    expect(state).toEqual({ components: {}, orderComponents: [] });
  });
});
