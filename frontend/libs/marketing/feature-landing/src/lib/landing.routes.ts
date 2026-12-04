import type { Route } from '@angular/router';
import { provideI18nScope, type TitleKey } from '@myapp/shared/util-i18n';

import { LANDING_SCOPE } from './landing-keys';
import { LandingPage } from './landing-page/landing-page';

const title: TitleKey = 'titles.home';

export const landingRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    component: LandingPage,
    title,
    providers: [
      provideI18nScope(LANDING_SCOPE, {
        pl: () => import('../i18n/pl.json'),
        en: () => import('../i18n/en.json'),
      }),
    ],
  },
];
