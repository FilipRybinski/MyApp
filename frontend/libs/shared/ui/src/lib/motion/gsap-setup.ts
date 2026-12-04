import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { MOTION } from './motion-settings';

let ready = false;

/**
 * GSAP with the app's plugins (ScrollTo, ScrollTrigger) and default duration
 * and easing. Called on first use, not at app start: only the views that
 * animate (and the scroller, through a dynamic import) load GSAP, so its
 * ~150 kB stay out of the initial bundle.
 */
export function setupGsap(): typeof gsap {
  if (!ready) {
    gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);
    gsap.defaults({ duration: MOTION.duration, ease: MOTION.ease });
    ready = true;
  }
  return gsap;
}
