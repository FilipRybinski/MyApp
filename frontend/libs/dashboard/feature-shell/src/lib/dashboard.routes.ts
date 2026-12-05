import type { CanMatchFn, ResolveFn, Route } from '@angular/router';
import { provideI18nScope, type TitleKey } from '@myapp/shared/util-i18n';

import { DASHBOARD_SCOPE } from './dashboard-keys';
import { ModulePage } from './module-page/module-page';
import { PreferencesPage } from './preferences-page/preferences-page';
import { DEFAULT_MODULE, findModule } from './modules';
import { DashboardShell } from './shell/dashboard-shell';

/** Only the six known module slugs; anything else goes to the default. */
const knownModule: CanMatchFn = (_route, segments) =>
  findModule(segments[0]?.path) !== undefined;

/** Browser tab title (a translation key) of the current module. */
const moduleTitle: ResolveFn<TitleKey> = (route) =>
  findModule(route.paramMap.get('module'))?.title ?? 'titles.dashboard';

/**
 * Routes of /app. The app protects them with authGuard on its `app` route,
 * so guests do not even download this code.
 */
export const dashboardRoutes: Route[] = [
  {
    path: '',
    component: DashboardShell,
    providers: [
      provideI18nScope(DASHBOARD_SCOPE, {
        pl: () => import('../i18n/pl.json'),
        en: () => import('../i18n/en.json'),
      }),
    ],
    children: [
      { path: '', pathMatch: 'full', redirectTo: DEFAULT_MODULE },
      {
        path: 'preferences',
        component: PreferencesPage,
        title: 'titles.preferences',
      },
      {
        path: ':module',
        canMatch: [knownModule],
        component: ModulePage,
        title: moduleTitle,
      },
      { path: '**', redirectTo: DEFAULT_MODULE },
    ],
  },
];
