import type { PayloadAction } from '@reduxjs/toolkit';

export type WizardItemState = {
  indexStep: number;
  currentStep: number;
};

export type WizardStateType = {
  currentId: string;
  wizards: Record<string, WizardItemState>;
};

export type WizardSliceRootState = {
  wizard?: WizardStateType;
};

export type InitWizardPayload = {
  id: string;
  initialStep?: number;
};

export type WizardStepPayload = {
  id: string;
};

export type SetCurrentStepPayload = {
  id: string;
  step: number;
};

export type InitWizardAction = PayloadAction<InitWizardPayload>;
export type NextStepAction = PayloadAction<WizardStepPayload>;
export type BackStepAction = PayloadAction<WizardStepPayload>;
export type SetCurrentStepAction = PayloadAction<SetCurrentStepPayload>;
export type RemoveWizardAction = PayloadAction<WizardStepPayload>;
