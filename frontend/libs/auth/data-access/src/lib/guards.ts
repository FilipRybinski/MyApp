import { inject } from '@angular/core';
import { type CanMatchFn, Router } from '@angular/router';
import { APP_PATHS } from '@myapp/shared/util-models';

import { AuthStore } from './auth-store';

/** Default page after signing in. */
const AFTER_LOGIN_PATH = `${APP_PATHS.app}/dashboard`;

async function ensureKnown(store: AuthStore): Promise<void> {
  if (store.status() === 'unknown') {
    await store.restoreSession();
  }
}

/** Only for signed-in users; others go to the login page with a returnUrl. */
export const authGuard: CanMatchFn = async (_route, segments) => {
  const store = inject(AuthStore);
  const router = inject(Router);
  await ensureKnown(store);
  if (store.isAuthenticated()) {
    return true;
  }
  const returnUrl = '/' + segments.map((s) => s.path).join('/');
  return router.createUrlTree([APP_PATHS.login], {
    queryParams: { returnUrl },
  });
};

/** Only for guests (login, register); signed-in users go to the app. */
export const guestGuard: CanMatchFn = async () => {
  const store = inject(AuthStore);
  const router = inject(Router);
  await ensureKnown(store);
  return store.isAuthenticated() ? router.parseUrl(AFTER_LOGIN_PATH) : true;
};

/**
 * A returnUrl from the query string, accepted only when it is a path inside
 * the app (prevents open redirects to other sites).
 */
export function safeReturnUrl(returnUrl: string | null | undefined): string {
  if (returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')) {
    return returnUrl;
  }
  return AFTER_LOGIN_PATH;
}
