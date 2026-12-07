'use client';

import type { HTMLMotionProps } from 'framer-motion';
import { m } from 'framer-motion';
import React from 'react';

import { MOTION_DURATION_BASE, MOTION_EASE, MOTION_OFFSET_Y } from './motionTokens';
import useReducedMotionSafe from './useReducedMotionSafe';

export type FadeInProps = Omit<
  HTMLMotionProps<'div'>,
  'initial' | 'animate' | 'exit' | 'variants' | 'transition'
> & {
  /** Segundos de espera antes de comenzar. */
  delay?: number;
  /** Píxeles de desplazamiento vertical inicial (`0` = solo desvanecimiento). */
  offset?: number;
  /** Duración en segundos. */
  duration?: number;
};

/** Desvanece y eleva levemente bloques montados dinámicamente en cliente. */
function FadeIn({
  delay = 0,
  offset = MOTION_OFFSET_Y,
  duration = MOTION_DURATION_BASE,
  children,
  ...props
}: FadeInProps) {
  const reduceMotion = useReducedMotionSafe();

  return (
    <m.div
      initial={reduceMotion ? false : { opacity: 0, y: offset }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: MOTION_EASE }}
      {...props}
    >
      {children}
    </m.div>
  );
}

export default FadeIn;
