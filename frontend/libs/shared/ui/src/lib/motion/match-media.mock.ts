import { vi } from 'vitest';

/**
 * Test helper: jsdom has no window.matchMedia, which ScrollTrigger needs and
 * prefersReducedMotion() reads. Stubs it; undo with vi.unstubAllGlobals().
 */
export function mockReducedMotion(reduce: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }));
}
