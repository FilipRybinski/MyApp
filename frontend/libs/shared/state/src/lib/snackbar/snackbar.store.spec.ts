import { TestBed } from '@angular/core/testing';

import { SnackbarStore } from './snackbar.store';

describe('SnackbarStore', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps one message per variant, at most four', () => {
    const store = TestBed.inject(SnackbarStore);
    store.success('A');
    store.error('B');
    store.info('C');
    store.warning('D');
    store.error('E', 'opis');
    expect(store.messages().map((m) => m.title)).toEqual(['A', 'C', 'D', 'E']);
    expect(store.messages().at(-1)?.text).toBe('opis');
  });

  it('hides success/info after 5 s and warnings after 8 s; errors stay', () => {
    const store = TestBed.inject(SnackbarStore);
    store.success('ok');
    store.warning('uwaga');
    store.error('błąd');
    vi.advanceTimersByTime(5000);
    expect(store.messages().map((m) => m.variant)).toEqual([
      'warning',
      'error',
    ]);
    vi.advanceTimersByTime(3000);
    expect(store.messages().map((m) => m.variant)).toEqual(['error']);
    vi.advanceTimersByTime(60_000);
    expect(store.messages()).toHaveLength(1);
  });

  it('dismisses on demand', () => {
    const store = TestBed.inject(SnackbarStore);
    const id = store.error('x');
    store.dismiss(id);
    expect(store.messages()).toHaveLength(0);
  });
});
