import { queryOptions } from '@tanstack/angular-query';

import type { AuthApi } from './auth-api';

type AuthQueryKey = readonly ['auth'];
type SessionQueryKey = readonly ['auth', 'session'];

/** Cache keys of auth data (TanStack Query). */
export const authQueryKeys: Readonly<{
  all: () => AuthQueryKey;
  session: () => SessionQueryKey;
}> = {
  all: () => ['auth'],
  session: () => ['auth', 'session'],
};

/** The session changes only through login/logout: cache it for 5 minutes. */
const SESSION_STALE_TIME = 5 * 60_000;

export function sessionQueryOptions(api: AuthApi) {
  return queryOptions({
    queryKey: authQueryKeys.session(),
    queryFn: () => api.isAuthorized(),
    staleTime: SESSION_STALE_TIME,
  });
}
