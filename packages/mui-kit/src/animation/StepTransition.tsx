'use client';

import Box from '@mui/material/Box';
import { m } from 'framer-motion';
import React from 'react';

import { MOTION_DURATION_BASE, MOTION_EASE, MOTION_OFFSET_X } from './motionTokens';
import useReducedMotionSafe from './useReducedMotionSafe';

const VISUALLY_HIDDEN_SX = {
  border: 0,
  clip: 'rect(0 0 0 0)',
  height: '1px',
  margin: '-1px',
  overflow: 'hidden',
  padding: 0,
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
} as const;

export type StepTransitionProps = {
  /** Índice del paso actual (orden creciente al avanzar). */
  stepIndex: number;
  /** Encabezado accesible anunciado al cambiar de paso (p. ej. «Paso 2 de 4: Datos»). */
  title: string;
  children: React.ReactNode;
};

/** Transición direccional para pasos de asistentes con traslado de foco accesible al título. */
function StepTransition({ stepIndex, title, children }: StepTransitionProps) {
  const reduceMotion = useReducedMotionSafe();
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const [previousStep, setPreviousStep] = React.useState(stepIndex);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [hasChanged, setHasChanged] = React.useState(false);

  if (stepIndex !== previousStep) {
    setDirection(stepIndex > previousStep ? 1 : -1);
    setPreviousStep(stepIndex);
    setHasChanged(true);
  }

  React.useEffect(() => {
    if (hasChanged) headingRef.current?.focus({ preventScroll: true });
  }, [stepIndex, hasChanged]);

  return (
    <div>
      <Box ref={headingRef} component="h2" tabIndex={-1} sx={VISUALLY_HIDDEN_SX}>
        {title}
      </Box>
      <m.div
        key={stepIndex}
        initial={reduceMotion || !hasChanged ? false : { opacity: 0, x: direction * MOTION_OFFSET_X }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: MOTION_DURATION_BASE, ease: MOTION_EASE }}
      >
        {children}
      </m.div>
    </div>
  );
}

export default StepTransition;
