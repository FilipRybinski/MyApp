import { TestBed } from '@angular/core/testing';

import { createCooldown } from './cooldown';

describe('createCooldown', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('counts down 60 seconds', () => {
    const cooldown = TestBed.runInInjectionContext(() => createCooldown());
    expect(cooldown.active()).toBe(false);
    cooldown.start();
    expect(cooldown.label()).toBe('1:00');
    vi.advanceTimersByTime(3000);
    expect(cooldown.label()).toBe('0:57');
    vi.advanceTimersByTime(57_000);
    expect(cooldown.active()).toBe(false);
    vi.advanceTimersByTime(5000);
    expect(cooldown.remaining()).toBe(0);
  });
});
