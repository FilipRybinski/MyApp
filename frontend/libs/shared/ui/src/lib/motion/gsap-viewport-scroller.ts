import { DOCUMENT, ViewportScroller } from '@angular/common';
import { inject, Service } from '@angular/core';
import type { gsap as Gsap } from 'gsap';

import { MOTION, prefersReducedMotion } from './motion-settings';

/**
 * The router's scroller with GSAP: links with a fragment (routerLink +
 * fragment, e.g. /#modules) scroll smoothly to the anchor instead of jumping.
 * The target's CSS scroll-margin-top (Tailwind scroll-mt-*) is kept as the
 * offset. Positions (back/forward, new page) are restored instantly.
 * GSAP is loaded on the first anchor scroll (dynamic import), so it is not
 * part of the app's initial bundle.
 */
@Service({ autoProvided: false })
export class GsapViewportScroller extends ViewportScroller {
  private readonly document = inject(DOCUMENT);
  private offset: () => [number, number] = () => [0, 0];
  /** GSAP, once the first anchor scroll has loaded it. */
  private gsap: typeof Gsap | null = null;

  setOffset(offset: [number, number] | (() => [number, number])): void {
    this.offset = typeof offset === 'function' ? offset : () => offset;
  }

  getScrollPosition(): [number, number] {
    const view = this.document.defaultView;
    return view ? [view.scrollX, view.scrollY] : [0, 0];
  }

  scrollToPosition(position: [number, number], options?: ScrollOptions): void {
    this.gsap?.killTweensOf(this.document.defaultView);
    this.document.defaultView?.scrollTo({
      ...options,
      left: position[0],
      top: position[1],
    });
  }

  scrollToAnchor(anchor: string, options?: ScrollOptions): void {
    const target = this.findAnchor(anchor);
    const view = this.document.defaultView;
    if (!target || !view) {
      return;
    }
    const margin = parseFloat(view.getComputedStyle(target).scrollMarginTop);
    const offsetY = this.offset()[1] + (Number.isNaN(margin) ? 0 : margin);

    const jump = () => {
      const top = target.getBoundingClientRect().top + view.scrollY - offsetY;
      view.scrollTo({ left: view.scrollX, top });
    };
    if (prefersReducedMotion() || options?.behavior === 'instant') {
      jump();
      return;
    }
    this.loadGsap().then((gsap) => {
      gsap.killTweensOf(view);
      gsap.to(view, {
        duration: MOTION.scrollDuration,
        ease: MOTION.scrollEase,
        scrollTo: { y: target, offsetY, autoKill: true },
      });
    }, jump);
  }

  /** Loads and configures GSAP on first use; a failed load just jumps. */
  private async loadGsap(): Promise<typeof Gsap> {
    if (!this.gsap) {
      const { setupGsap } = await import('./gsap-setup');
      this.gsap = setupGsap();
    }
    return this.gsap;
  }

  setHistoryScrollRestoration(scrollRestoration: 'auto' | 'manual'): void {
    const history = this.document.defaultView?.history;
    if (history) {
      history.scrollRestoration = scrollRestoration;
    }
  }

  /** Element with the anchor as id, else the first one with it as name. */
  private findAnchor(anchor: string): HTMLElement | null {
    return (
      this.document.getElementById(anchor) ??
      this.document.getElementsByName(anchor).item(0)
    );
  }
}
