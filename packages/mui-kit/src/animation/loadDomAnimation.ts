/** Carga diferida del conjunto `domAnimation` para `LazyMotion` sin bloquear el primer pintado. */
export const loadDomAnimation = () => import('./domAnimationFeatures').then((mod) => mod.domAnimation);
