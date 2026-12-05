import { hideSplash, SPLASH_MIN_MS, withTimeout } from './splash';

describe('splash', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.getElementById('splash')?.remove();
    Reflect.deleteProperty(window, '__splash');
  });

  it('stays at least the minimum time, then fades out and is removed', async () => {
    const element = document.createElement('div');
    element.id = 'splash';
    document.body.append(element);
    const stop = vi.fn();
    Reflect.set(window, '__splash', { shownAt: Date.now(), stop });

    const done = hideSplash(document);
    expect(stop).toHaveBeenCalled();
    vi.advanceTimersByTime(SPLASH_MIN_MS - 1);
    expect(element.classList.contains('splash-hidden')).toBe(false);
    vi.advanceTimersByTime(1);
    expect(element.classList.contains('splash-hidden')).toBe(true);
    vi.advanceTimersByTime(200);
    await done;
    expect(document.getElementById('splash')).toBeNull();
  });

  it('does nothing without a splash', async () => {
    await hideSplash(document);
  });

  it('gives up waiting after the timeout', async () => {
    let finished = false;
    const done = withTimeout(new Promise(() => undefined), 1000).then(() => {
      finished = true;
    });
    vi.advanceTimersByTime(1000);
    await done;
    expect(finished).toBe(true);
  });
});
