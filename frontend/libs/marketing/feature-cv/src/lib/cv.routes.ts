import type { Route } from '@angular/router';
import { provideI18nScope, type TitleKey } from '@myapp/shared/util-i18n';

import { CV_SCOPE } from './cv-keys';
import { CvPage } from './cv-page/cv-page';

const title: TitleKey = 'titles.cv';

export const cvRoutes: Route[] = [
  {
    path: '',
    component: CvPage,
    title,
    providers: [
      provideI18nScope(CV_SCOPE, {
        pl: () => import('../i18n/pl.json'),
        en: () => import('../i18n/en.json'),
      }),
    ],
  },
];
