import { createSlice } from '@reduxjs/toolkit';

import type {
  BackStepAction,
  InitWizardAction,
  NextStepAction,
  RemoveWizardAction,
  SetCurrentStepAction,
  WizardSliceRootState,
  WizardStateType,
} from './types';

const initialState: WizardStateType = {
  currentId: '',
  wizards: {},
};

export const wizardSlice = createSlice({
  name: 'wizard',
  initialState,
  reducers: {
    cleanState: () => ({ currentId: '', wizards: {} }),
    initWizard: (state, { payload: { id, initialStep = 1 } }: InitWizardAction) => {
      const normalizedStep = Math.max(1, initialStep);
      state.currentId = id;
      state.wizards[id] = {
        indexStep: normalizedStep - 1,
        currentStep: normalizedStep,
      };
    },
    nextStep: (state, { payload: { id } }: NextStepAction) => {
      const wizard = state.wizards[id];
      if (!wizard) return;

      wizard.indexStep += 1;
      wizard.currentStep += 1;
    },
    backStep: (state, { payload: { id } }: BackStepAction) => {
      const wizard = state.wizards[id];
      if (!wizard || wizard.indexStep <= 0) return;

      wizard.indexStep -= 1;
      wizard.currentStep -= 1;
    },
    setCurrentStep: (state, { payload: { id, step } }: SetCurrentStepAction) => {
      const wizard = state.wizards[id];
      if (!wizard) return;

      const normalizedStep = Math.max(1, step);
      wizard.indexStep = normalizedStep - 1;
      wizard.currentStep = normalizedStep;
    },
    removeWizard: (state, { payload: { id } }: RemoveWizardAction) => {
      delete state.wizards[id];
      if (state.currentId === id) {
        state.currentId = '';
      }
    },
  },
});

export const { reducer: reducerWizard, actions: actionsWizard } = wizardSlice;

export const selectWizardState = (state: WizardSliceRootState): WizardStateType =>
  state.wizard ?? initialState;

export default reducerWizard;
