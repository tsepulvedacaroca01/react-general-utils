import { createSlice } from '@reduxjs/toolkit';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import type {
  CloseDrawerAction,
  DeleteDrawerAction,
  DrawerSide,
  DrawerSliceRootState,
  DrawerStateType,
  OpenDrawerAction,
} from './types';

let drawerSequence = 0;

function createDrawerKey(): string {
  drawerSequence += 1;
  return `drawer-${drawerSequence}-${Math.random().toString(36).slice(2, 8)}`;
}

const initialState: DrawerStateType = {
  components: {},
  orderComponents: [],
};

export const drawerSlice = createSlice({
  name: 'drawer',
  initialState,
  reducers: {
    cleanState: () => ({ components: {}, orderComponents: [] }),
    openDrawer: {
      reducer: (state, { payload }: OpenDrawerAction) => {
        const newId = createDrawerKey();
        state.components[newId] = {
          Component: payload.Component,
          open: true,
          side: payload.side,
        };
        state.orderComponents.push(newId);
      },
      prepare: (Component: React.ReactElement, side: DrawerSide = 'right') => ({
        payload: { Component, side },
      }),
    },
    closeDrawer: (state, { payload }: CloseDrawerAction) => {
      const targetKey = payload ?? state.orderComponents[state.orderComponents.length - 1];
      if (!targetKey || !state.components[targetKey]) return;

      state.components[targetKey].open = false;
    },
    deleteDrawer: (state, { payload }: DeleteDrawerAction) => {
      if (payload) {
        const index = state.orderComponents.indexOf(payload);
        if (index !== -1) {
          state.orderComponents.splice(index, 1);
        }
        delete state.components[payload];
        return;
      }

      const lastKey = state.orderComponents.pop();
      if (!lastKey) return;

      delete state.components[lastKey];
    },
    closeAllDrawer: (state) => {
      for (const key of Object.keys(state.components)) {
        state.components[key].open = false;
      }
    },
  },
});

export const { reducer: reducerDrawer, actions: actionsDrawer } = drawerSlice;

export const selectDrawerState = (state: DrawerSliceRootState): DrawerStateType =>
  state.drawer ?? initialState;

/** Hook solo-acciones para controlar drawers sin suscribirse a cambios del estado. */
export function useDrawerActions() {
  const dispatch = useDispatch();

  return React.useMemo(
    () => ({
      cleanState: () => dispatch(actionsDrawer.cleanState()),
      openDrawer: (component: React.ReactElement, side: DrawerSide = 'right') =>
        dispatch(actionsDrawer.openDrawer(component, side)),
      closeDrawer: (key?: string) => dispatch(actionsDrawer.closeDrawer(key)),
      deleteDrawer: (key?: string) => dispatch(actionsDrawer.deleteDrawer(key)),
      closeAllDrawer: () => dispatch(actionsDrawer.closeAllDrawer()),
    }),
    [dispatch],
  );
}

/** Hook selector del estado completo de la pila de drawers. */
export function useDrawerState(): DrawerStateType {
  return useSelector(selectDrawerState);
}

export default reducerDrawer;
