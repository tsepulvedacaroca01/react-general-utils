import { createSlice } from '@reduxjs/toolkit';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import type {
  CloseModalAction,
  DeleteModalAction,
  ModalSliceRootState,
  ModalStateType,
  OpenModalAction,
} from './types';

let modalSequence = 0;

function createModalKey(): string {
  modalSequence += 1;
  return `modal-${modalSequence}-${Math.random().toString(36).slice(2, 8)}`;
}

const initialState: ModalStateType = {
  components: {},
  orderComponents: [],
};

export const modalSlice = createSlice({
  name: 'modal',
  initialState,
  reducers: {
    cleanState: () => ({ components: {}, orderComponents: [] }),
    openModal: (state, { payload }: OpenModalAction) => {
      const newId = createModalKey();
      state.components[newId] = {
        Component: payload,
        open: true,
      };
      state.orderComponents.push(newId);
    },
    closeModal: (state, { payload }: CloseModalAction) => {
      const targetKey = payload ?? state.orderComponents[state.orderComponents.length - 1];
      if (!targetKey || !state.components[targetKey]) return;

      state.components[targetKey].open = false;
    },
    deleteModal: (state, { payload }: DeleteModalAction) => {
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
    closeAllModal: (state) => {
      for (const key of Object.keys(state.components)) {
        state.components[key].open = false;
      }
    },
  },
});

export const { reducer: reducerModal, actions: actionsModal } = modalSlice;

export const selectModalState = (state: ModalSliceRootState): ModalStateType =>
  state.modal ?? initialState;

/** Hook solo-acciones para controlar modales sin suscribirse a cambios del estado. */
export function useModalActions() {
  const dispatch = useDispatch();

  return React.useMemo(
    () => ({
      cleanState: () => dispatch(actionsModal.cleanState()),
      openModal: (component: React.ReactElement) => dispatch(actionsModal.openModal(component)),
      closeModal: (key?: string) => dispatch(actionsModal.closeModal(key)),
      deleteModal: (key?: string) => dispatch(actionsModal.deleteModal(key)),
      closeAllModal: () => dispatch(actionsModal.closeAllModal()),
    }),
    [dispatch],
  );
}

/** Hook selector del estado completo de la pila de modales. */
export function useModalState(): ModalStateType {
  return useSelector(selectModalState);
}

export default reducerModal;
