/** Shared timing of the app's GSAP animations (seconds). */
export const MOTION = {
  duration: 0.25,
  stagger: 0.04,
  ease: 'power3.out',
  /** Distance (px) an element slides up when it enters. */
  enterOffset: 24,
  /** Smooth scroll to an in-page anchor (#modules, #how-it-works...). */
  scrollDuration: 0.9,
  scrollEase: 'power2.inOut',
  /** A section is revealed when its top passes this point of the viewport. */
  revealStart: 'top 85%',
};

/** True when the user asked the system for less motion (or no browser). */
export function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia !== 'function' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
