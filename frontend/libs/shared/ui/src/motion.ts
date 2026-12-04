/*
 * @myapp/shared/ui/motion: GSAP animation helpers for pages (skill `gsap`).
 * A separate entry point on purpose: everything reachable from the main
 * @myapp/shared/ui barrel lands in the initial bundle, and GSAP (~150 kB)
 * belongs only in the lazy chunks of the pages that animate.
 */
export { injectEnterAnimation } from './lib/motion/enter-animation';
export { injectScrollReveal } from './lib/motion/scroll-reveal';
