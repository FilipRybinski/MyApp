import { inject } from '@angular/core';
import { type CanMatchFn, Router } from '@angular/router';
import {
  type FeatureFlag,
  FeatureFlags,
} from '@myapp/shared/data-access-feature-flags';
import { APP_PATHS } from '@myapp/shared/util-models';

import { AuthStore } from './auth-store';

/*
 * Every route of the app declares who may open it, with one of these guards
 * on itself or a parent (checked by app.routes.spec.ts):
 *   publicGuard            everyone (CV, links from e-mails)
 *   guestGuard             guests only (landing page, login, register...)
 *   authGuard              signed-in users only (/app)
 *   featureGuard(flag)     only while the backend feature flag is on
 * All are canMatch: a refused route's code is not even downloaded.
 */

/** Default page after signing in. */
const AFTER_LOGIN_PATH = APP_PATHS.dashboard;

async function ensureKnown(store: AuthStore): Promise<void> {
  if (store.status() === 'unknown') {
    await store.restoreSession();
  }
}

/** Open to everyone; declared so that no route is public by accident. */
export const publicGuard: CanMatchFn = () => true;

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

/**
 * Only for guests (landing page, login, register, forgot password): a
 * signed-in user goes to the dashboard, so the guest views show again only
 * after signing out. With the `dashboard` flag off there is no panel to go
 * to: a signed-in user then stays on (or goes to) the landing page.
 */
export const guestGuard: CanMatchFn = async (_route, segments) => {
  const store = inject(AuthStore);
  const router = inject(Router);
  const flags = inject(FeatureFlags);
  await ensureKnown(store);
  if (!store.isAuthenticated()) {
    return true;
  }
  if ((await flags.load()).dashboard) {
    return router.parseUrl(AFTER_LOGIN_PATH);
  }
  const onLanding = segments.length === 0;
  return onLanding ? true : router.parseUrl(APP_PATHS.home);
};

/**
 * Only while the feature flag is on (GET /FeatureFlags/GetFeatureFlags,
 * loaded at app start); otherwise the user goes to the start page.
 */
export function featureGuard(flag: FeatureFlag): CanMatchFn {
  return async () => {
    const flags = inject(FeatureFlags);
    const router = inject(Router);
    return (await flags.load())[flag] ? true : router.parseUrl(APP_PATHS.home);
  };
}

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
