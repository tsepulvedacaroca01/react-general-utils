import type { PayloadAction } from '@reduxjs/toolkit';
import type React from 'react';

export type DrawerSide = 'left' | 'right' | 'top' | 'bottom';

export type DrawerEntry = {
  Component: React.ReactElement;
  open: boolean;
  side: DrawerSide;
};

export type DrawerStateType = {
  components: Record<string, DrawerEntry>;
  orderComponents: string[];
};

export type DrawerSliceRootState = {
  drawer?: DrawerStateType;
};

export type OpenDrawerPayload = {
  Component: React.ReactElement;
  side: DrawerSide;
};

export type OpenDrawerAction = PayloadAction<OpenDrawerPayload>;
export type CloseDrawerAction = PayloadAction<string | undefined>;
export type DeleteDrawerAction = PayloadAction<string | undefined>;
