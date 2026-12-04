/** URL paths of the app (English, shared across domains). */
type AppPath = '/' | '/cv' | '/login' | '/register' | '/app';

export interface AppPaths {
  home: AppPath;
  cv: AppPath;
  login: AppPath;
  register: AppPath;
  app: AppPath;
}

export const APP_PATHS: Readonly<AppPaths> = {
  home: '/',
  cv: '/cv',
  login: '/login',
  register: '/register',
  app: '/app',
};

/** In-page anchors (fragments) of the public pages. */
export type AppFragment = 'modules' | 'how-it-works' | 'idea' | 'contact';
