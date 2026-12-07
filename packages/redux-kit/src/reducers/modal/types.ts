import type { PayloadAction } from '@reduxjs/toolkit';
import type React from 'react';

export type ModalEntry = {
  Component: React.ReactElement;
  open: boolean;
};

export type ModalStateType = {
  components: Record<string, ModalEntry>;
  orderComponents: string[];
};

export type ModalSliceRootState = {
  modal?: ModalStateType;
};

export type OpenModalPayload = React.ReactElement;
export type OpenModalAction = PayloadAction<OpenModalPayload>;
export type CloseModalAction = PayloadAction<string | undefined>;
export type DeleteModalAction = PayloadAction<string | undefined>;
