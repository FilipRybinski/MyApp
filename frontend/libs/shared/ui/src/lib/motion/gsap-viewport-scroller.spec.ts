import { ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { gsap } from 'gsap';

import { provideGsap } from './gsap-config';
import { mockReducedMotion } from './match-media.mock';
import { GsapViewportScroller } from './gsap-viewport-scroller';

describe('GsapViewportScroller', () => {
  let section: HTMLElement;

  beforeEach(() => {
    mockReducedMotion(false);
    TestBed.configureTestingModule({ providers: [provideGsap()] });
    section = document.createElement('section');
    section.id = 'modules';
    section.style.scrollMarginTop = '16px';
    document.body.append(section);
  });

  afterEach(() => {
    section.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('replaces the router scroller', () => {
    expect(TestBed.inject(ViewportScroller)).toBeInstanceOf(
      GsapViewportScroller,
    );
  });

  it('loads GSAP and scrolls to an anchor with a tween, keeping scroll-margin-top', async () => {
    const to = vi.spyOn(gsap, 'to');
    TestBed.inject(ViewportScroller).scrollToAnchor('modules');

    await vi.waitFor(() =>
      expect(to).toHaveBeenCalledWith(
        window,
        expect.objectContaining({
          scrollTo: { y: section, offsetY: 16, autoKill: true },
        }),
      ),
    );
  });

  it('jumps without animation when the user prefers reduced motion', () => {
    mockReducedMotion(true);
    const to = vi.spyOn(gsap, 'to');
    const scrollTo = vi.spyOn(window, 'scrollTo').mockReturnValue(undefined);
    TestBed.inject(ViewportScroller).scrollToAnchor('modules');

    expect(to).not.toHaveBeenCalled();
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: -16 });
  });

  it('ignores an unknown anchor', () => {
    const to = vi.spyOn(gsap, 'to');
    TestBed.inject(ViewportScroller).scrollToAnchor('missing');
    expect(to).not.toHaveBeenCalled();
  });
});
