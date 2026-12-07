'use client';

import { LazyMotion } from 'framer-motion';
import React from 'react';

const loadDomMax = () => import('./domMaxFeatures').then((module) => module.default);

export type LazyMotionMaxProps = {
  children: React.ReactNode;
};

/** Envuelve árboles que requieren `layout`, `layoutId` o `drag`, descargando `domMax` bajo demanda. */
function LazyMotionMax({ children }: LazyMotionMaxProps) {
  return <LazyMotion features={loadDomMax}>{children}</LazyMotion>;
}

export default LazyMotionMax;
