import { HttpErrorResponse } from '@angular/common/http';
import { QueryClient } from '@tanstack/angular-query';

/** Server data counts as fresh for a minute: no refetch on every visit. */
export const DEFAULT_STALE_TIME = 60_000;
/** Unused cached data is dropped after five minutes. */
const DEFAULT_GC_TIME = 5 * 60_000;
const MAX_RETRIES = 2;

/** Retries only what can succeed later: network errors and 5xx, not 4xx. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  const clientError =
    error instanceof HttpErrorResponse &&
    error.status >= 400 &&
    error.status < 500;
  return !clientError && failureCount < MAX_RETRIES;
}

/** The app's TanStack Query client (request cache for server data). */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DEFAULT_STALE_TIME,
        gcTime: DEFAULT_GC_TIME,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  });
}
