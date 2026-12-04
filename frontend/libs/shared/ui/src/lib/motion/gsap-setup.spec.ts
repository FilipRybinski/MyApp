import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { mockReducedMotion } from './match-media.mock';
import { MOTION } from './motion-settings';
import { setupGsap } from './gsap-setup';

describe('setupGsap', () => {
  beforeEach(() => mockReducedMotion(false));
  afterEach(() => vi.unstubAllGlobals());

  it('registers the plugins and the app defaults once', () => {
    const registerPlugin = vi.spyOn(gsap, 'registerPlugin');

    expect(setupGsap()).toBe(gsap);
    setupGsap();

    expect(registerPlugin).toHaveBeenCalledTimes(1);
    expect(registerPlugin).toHaveBeenCalledWith(ScrollToPlugin, ScrollTrigger);
    expect(gsap.defaults()).toMatchObject({
      duration: MOTION.duration,
      ease: gsap.parseEase(MOTION.ease),
    });
  });
});
