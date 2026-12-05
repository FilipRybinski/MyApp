/** URL paths of the app (English, shared across domains). */
type AppPath =
  | '/'
  | '/cv'
  | '/login'
  | '/register'
  | '/forgot-password'
  | '/confirm-email'
  | '/reset-password'
  | '/unsubscribe'
  | '/app'
  | '/app/dashboard'
  | '/app/preferences';

export interface AppPaths {
  home: AppPath;
  cv: AppPath;
  login: AppPath;
  register: AppPath;
  forgotPassword: AppPath;
  /** Target of the link in the confirmation e-mail: keep in sync with the backend (AccountLinksConfiguration). */
  confirmEmail: AppPath;
  /** Target of the link in the password reset e-mail: keep in sync with the backend. */
  resetPassword: AppPath;
  /** Target of the link in notification e-mails: keep in sync with the backend. */
  unsubscribe: AppPath;
  app: AppPath;
  /** Start page of a signed-in user (after login, instead of the landing page). */
  dashboard: AppPath;
  preferences: AppPath;
}

export const APP_PATHS: Readonly<AppPaths> = {
  home: '/',
  cv: '/cv',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  confirmEmail: '/confirm-email',
  resetPassword: '/reset-password',
  unsubscribe: '/unsubscribe',
  app: '/app',
  dashboard: '/app/dashboard',
  preferences: '/app/preferences',
};

/** In-page anchors (fragments) of the public pages. */
export type AppFragment = 'modules' | 'how-it-works' | 'idea' | 'contact';
