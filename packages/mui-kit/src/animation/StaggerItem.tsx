'use client';

import type { HTMLMotionProps, Variants } from 'framer-motion';
import { m } from 'framer-motion';
import React from 'react';

import { MOTION_DURATION_BASE, MOTION_EASE, MOTION_OFFSET_Y } from './motionTokens';

export type StaggerItemProps = Omit<
  HTMLMotionProps<'div'>,
  'initial' | 'animate' | 'exit' | 'variants'
>;

const ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: MOTION_OFFSET_Y },
  show: { opacity: 1, y: 0, transition: { duration: MOTION_DURATION_BASE, ease: MOTION_EASE } },
};

/** Elemento hijo de `StaggerList` que hereda sus variantes de entrada. */
function StaggerItem({ children, ...props }: StaggerItemProps) {
  return (
    <m.div variants={ITEM_VARIANTS} {...props}>
      {children}
    </m.div>
  );
}

export default StaggerItem;
