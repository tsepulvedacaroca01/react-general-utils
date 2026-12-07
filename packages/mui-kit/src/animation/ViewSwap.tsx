'use client';

import type { HTMLMotionProps } from 'framer-motion';
import { m } from 'framer-motion';
import React from 'react';

import { MOTION_DURATION_BASE, MOTION_EASE, MOTION_OFFSET_Y } from './motionTokens';
import useReducedMotionSafe from './useReducedMotionSafe';

export type ViewSwapProps = Omit<
  HTMLMotionProps<'div'>,
  'initial' | 'animate' | 'exit' | 'variants' | 'transition'
> & {
  /** Clave que identifica la vista activa (`cards`, `table`, etc.). */
  viewKey: string | number;
  /** Permite omitir la animación cuando el cambio no fue iniciado por el usuario. */
  animated?: boolean;
};

/** Transición de entrada al alternar entre vistas equivalentes sin duplicar nodos en el DOM. */
function ViewSwap({ viewKey, animated = true, children, ...props }: ViewSwapProps) {
  const reduceMotion = useReducedMotionSafe();
  const [previousKey, setPreviousKey] = React.useState(viewKey);
  const [hasChanged, setHasChanged] = React.useState(false);

  if (viewKey !== previousKey) {
    setPreviousKey(viewKey);
    setHasChanged(animated);
  }

  return (
    <m.div
      key={viewKey}
      initial={reduceMotion || !hasChanged ? false : { opacity: 0, y: MOTION_OFFSET_Y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DURATION_BASE, ease: MOTION_EASE }}
      {...props}
    >
      {children}
    </m.div>
  );
}

export default ViewSwap;
