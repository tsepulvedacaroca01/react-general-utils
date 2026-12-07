'use client';

import React from 'react';
import { useDispatch } from 'react-redux';

import { actionsModal } from '../reducers/modal/slice';
import type { ConfirmModalOptions } from './ConfirmModal';
import ConfirmModal from './ConfirmModal';

/**
 * Abre un `ConfirmModal` en la pila global de Redux desde cualquier componente sin conectarse al estado de modales.
 */
export function useConfirmModal(): (options: ConfirmModalOptions) => void {
  const dispatch = useDispatch();

  return React.useCallback(
    (options: ConfirmModalOptions) => {
      dispatch(actionsModal.openModal(React.createElement(ConfirmModal, options)));
    },
    [dispatch],
  );
}

export default useConfirmModal;
