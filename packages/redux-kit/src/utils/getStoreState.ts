import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit';

/**
 * Lee el estado del store bajo demanda (como thunk) para manejadores de eventos o envíos de formulario
 * sin suscribir el componente al store completo.
 */
export function getStoreState<TState = unknown>(): ThunkAction<
  TState,
  TState,
  unknown,
  UnknownAction
> {
  return (_dispatch, getState) => getState();
}

export default getStoreState;
