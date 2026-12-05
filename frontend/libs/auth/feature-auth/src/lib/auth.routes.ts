import type {
  ResolveFn,
  Route,
  UrlMatchResult,
  UrlSegment,
} from '@angular/router';
import { guestGuard, publicGuard } from '@myapp/auth/data-access';
import { provideI18nScope, type TitleKey } from '@myapp/shared/util-i18n';

import { AuthPage, type AuthMode } from './auth-page/auth-page';
import { AUTH_SCOPE } from './auth-keys';
import { ConfirmEmailPage } from './confirm-email/confirm-email-page';
import { ForgotPasswordPage } from './forgot-password/forgot-password-page';
import { ResetPasswordPage } from './reset-password/reset-password-page';
import { UnsubscribePage } from './unsubscribe/unsubscribe-page';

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

/**
 * Auth screens. `/confirm-email`, `/reset-password` and `/unsubscribe` are the targets of the
 * e-mail links: the backend builds them (AccountLinksConfiguration), so keep
 * the paths in sync with it. They take `?token=` as an input.
 */
export const authRoutes: Route[] = [
  {
    path: '',
    providers: [
      provideI18nScope(AUTH_SCOPE, {
        pl: () => import('../i18n/pl.json'),
        en: () => import('../i18n/en.json'),
      }),
    ],
    children: [
      {
        matcher: authMatcher,
        canMatch: [guestGuard],
        component: AuthPage,
        title: authTitle,
      },
      {
        path: 'forgot-password',
        canMatch: [guestGuard],
        component: ForgotPasswordPage,
        title: 'titles.forgotPassword',
      },
      {
        // E-mail links: open whether signed in or not.
        path: 'confirm-email',
        canMatch: [publicGuard],
        component: ConfirmEmailPage,
        title: 'titles.confirmEmail',
      },
      {
        path: 'reset-password',
        canMatch: [publicGuard],
        component: ResetPasswordPage,
        title: 'titles.resetPassword',
      },
      {
        path: 'unsubscribe',
        canMatch: [publicGuard],
        component: UnsubscribePage,
        title: 'titles.unsubscribe',
      },
    ],
  },
];
