import { ViewportScroller } from '@angular/common';
import {
  type EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';

import { GsapViewportScroller } from './gsap-viewport-scroller';

/**
 * GSAP for the whole app: smooth scrolling of router links to anchors
 * (replaces Angular's ViewportScroller). GSAP itself is not loaded here:
 * setupGsap() configures it on first use (see gsap-setup.ts).
 */
export function provideGsap(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ViewportScroller, useClass: GsapViewportScroller },
  ]);
}
