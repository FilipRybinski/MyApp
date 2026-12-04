import {
  afterEveryRender,
  DestroyRef,
  ElementRef,
  inject,
} from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { setupGsap } from './gsap-setup';
import { MOTION, prefersReducedMotion } from './motion-settings';

/** Section revealed while scrolling; its `data-reveal-item` children stagger. */
const REVEAL_SECTION = '[data-reveal]';
const REVEAL_ITEM = '[data-reveal-item]';

/**
 * Scroll animation of a page: every element of the host marked with
 * `data-reveal` fades in and slides up once, when it scrolls into view
 * (also when a link scrolls to it, e.g. /#modules). Its children marked with
 * `data-reveal-item` follow one after another; without them the section
 * itself is animated. Skipped when the user prefers reduced motion.
 * Call in an injection context (a page component's constructor).
 *
 * Sections are picked up after every render, so content shown later (after
 * the translations load, inside @if) is animated too, each section once.
 */
export function injectScrollReveal(): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const prepared = new WeakSet<Element>();
  const context = gsap.context(() => undefined, host);

  afterEveryRender(() => {
    const sections = [...host.querySelectorAll(REVEAL_SECTION)].filter(
      (section) => !prepared.has(section),
    );
    if (sections.length === 0) {
      return;
    }
    sections.forEach((section) => prepared.add(section));
    if (prefersReducedMotion()) {
      return;
    }
    setupGsap();
    context.add(() => {
      for (const section of sections) {
        const items = section.querySelectorAll(REVEAL_ITEM);
        gsap.from(items.length > 0 ? items : section, {
          autoAlpha: 0,
          y: MOTION.enterOffset,
          stagger: MOTION.stagger,
          clearProps: 'opacity,visibility,transform',
          scrollTrigger: {
            trigger: section,
            start: MOTION.revealStart,
            once: true,
          },
        });
      }
    });
    // Trigger positions depend on the final layout.
    ScrollTrigger.refresh();
  });

  inject(DestroyRef).onDestroy(() => context.revert());
}
