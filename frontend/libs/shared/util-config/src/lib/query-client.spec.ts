import { HttpErrorResponse } from '@angular/common/http';

import {
  createQueryClient,
  DEFAULT_STALE_TIME,
  shouldRetry,
} from './query-client';

describe('query client', () => {
  it('caches queries for a minute by default', () => {
    const options = createQueryClient().getDefaultOptions();
    expect(options.queries?.staleTime).toBe(DEFAULT_STALE_TIME);
    expect(options.mutations?.retry).toBe(false);
  });

  it('retries server and network errors, but not client errors', () => {
    expect(shouldRetry(0, new HttpErrorResponse({ status: 500 }))).toBe(true);
    expect(shouldRetry(0, new HttpErrorResponse({ status: 0 }))).toBe(true);
    expect(shouldRetry(2, new HttpErrorResponse({ status: 503 }))).toBe(false);
    expect(shouldRetry(0, new HttpErrorResponse({ status: 401 }))).toBe(false);
    expect(shouldRetry(0, new HttpErrorResponse({ status: 404 }))).toBe(false);
  });
});
