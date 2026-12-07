'use client';

import type { HTMLMotionProps, Variants } from 'framer-motion';
import { m } from 'framer-motion';
import React from 'react';

import { computeStaggerStep } from './motionTokens';
import useReducedMotionSafe from './useReducedMotionSafe';

export type StaggerListProps = Omit<
  HTMLMotionProps<'div'>,
  'initial' | 'animate' | 'exit' | 'variants'
> & {
  /** Cantidad de hijos `StaggerItem` para acotar la duración total de la entrada. */
  count: number;
};

/** Contenedor escalonado cuyos hijos `StaggerItem` aparecen de forma progresiva. */
function StaggerList({ count, children, ...props }: StaggerListProps) {
  const reduceMotion = useReducedMotionSafe();
  const step = computeStaggerStep(count);
  const variants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: step } },
  };

  return (
    <m.div
      variants={variants}
      initial={reduceMotion ? false : 'hidden'}
      animate="show"
      {...props}
    >
      {children}
    </m.div>
  );
}

export default StaggerList;
