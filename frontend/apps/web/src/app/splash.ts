/** The splash stays at least this long, so a fast start does not flash. */
export const SPLASH_MIN_MS = 400;
/** Fade-out (matches the CSS transition in index.html). */
const SPLASH_FADE_MS = 200;
/** Start-up requests give up after this; the app opens as a guest. */
export const START_TIMEOUT_MS = 8000;

interface SplashHandle {
  shownAt: number;
  stop(): void;
}

function isSplashHandle(value: unknown): value is SplashHandle {
  return (
    typeof value === 'object' &&
    value !== null &&
    'shownAt' in value &&
    typeof value.shownAt === 'number' &&
    'stop' in value &&
    typeof value.stop === 'function'
  );
}

/** Waits for `work`, but never longer than `ms` (resolves either way). */
export function withTimeout(work: Promise<unknown>, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    void work
      .catch(() => undefined)
      .finally(() => {
        clearTimeout(timer);
        resolve();
      });
  });
}

/**
 * Fades out the splash of index.html (SPEC § 4.8) once the app knows the
 * user: after at least SPLASH_MIN_MS, then removed from the DOM.
 * No-op without the splash (tests, SSR).
 */
export function hideSplash(document: Document): Promise<void> {
  const element = document.getElementById('splash');
  if (!element) return Promise.resolve();
  const handle = Reflect.get(document.defaultView ?? {}, '__splash');
  const splash = isSplashHandle(handle) ? handle : null;
  splash?.stop();
  const wait = splash
    ? Math.max(0, SPLASH_MIN_MS - (Date.now() - splash.shownAt))
    : 0;
  return new Promise((resolve) => {
    setTimeout(() => {
      element.classList.add('splash-hidden');
      setTimeout(() => {
        element.remove();
        resolve();
      }, SPLASH_FADE_MS);
    }, wait);
  });
}
