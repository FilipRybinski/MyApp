import type {
  ResolveFn,
  Route,
  UrlMatchResult,
  UrlSegment,
} from '@angular/router';
import { guestGuard } from '@myapp/auth/data-access';
import { provideI18nScope, type TitleKey } from '@myapp/shared/util-i18n';

import { AuthPage, type AuthMode } from './auth-page/auth-page';
import { AUTH_SCOPE } from './auth-keys';

const AUTH_MODES: readonly AuthMode[] = ['login', 'register'];

function isAuthMode(path: string): path is AuthMode {
  return AUTH_MODES.some((mode) => mode === path);
}

/**
 * One route for both tabs, so switching the tab keeps the page (and e.g. the
 * e-mail prefilled after registration). The segment is bound to `mode`.
 */
export function authMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  const [first] = segments;
  if (segments.length === 1 && isAuthMode(first.path)) {
    return { consumed: segments, posParams: { mode: first } };
  }
  return null;
}

/** Browser tab title (a translation key) for the current tab. */
const authTitle: ResolveFn<TitleKey> = (route) =>
  route.url[0]?.path === 'register' ? 'titles.register' : 'titles.login';

export const authRoutes: Route[] = [
  {
    matcher: authMatcher,
    canMatch: [guestGuard],
    component: AuthPage,
    title: authTitle,
    providers: [
      provideI18nScope(AUTH_SCOPE, {
        pl: () => import('../i18n/pl.json'),
        en: () => import('../i18n/en.json'),
      }),
    ],
  },
];
