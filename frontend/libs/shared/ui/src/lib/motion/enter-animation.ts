import {
  afterEveryRender,
  DestroyRef,
  ElementRef,
  inject,
} from '@angular/core';
import { gsap } from 'gsap';

import { setupGsap } from './gsap-setup';
import { MOTION, prefersReducedMotion } from './motion-settings';

/** Attribute that marks the elements animated by injectEnterAnimation. */
const MOTION_ITEM = '[data-motion]';
/** Value of `trigger` before the first animation. */
const NOT_ANIMATED = Symbol('not animated');

/**
 * Enter animation of a view: on the first render with content and after
 * every change of `trigger` (e.g. a route parameter of a reused component),
 * the host's elements marked with `data-motion` fade in and slide up one
 * after another. Skipped when the user prefers reduced motion.
 * Call in an injection context.
 */
export function injectEnterAnimation(trigger: () => unknown): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  let animated: unknown = NOT_ANIMATED;
  let context: gsap.Context | undefined;

  afterEveryRender(() => {
    const key = trigger();
    const items = host.querySelectorAll(MOTION_ITEM);
    // Content may come later (e.g. after the translations load).
    if (Object.is(key, animated) || items.length === 0) {
      return;
    }
    animated = key;
    context?.revert();
    if (prefersReducedMotion()) {
      return;
    }
    setupGsap();
    context = gsap.context(() => {
      gsap.from(items, {
        autoAlpha: 0,
        y: MOTION.enterOffset,
        stagger: MOTION.stagger,
        clearProps: 'opacity,visibility,transform',
      });
    }, host);
  });

  inject(DestroyRef).onDestroy(() => context?.revert());
}
