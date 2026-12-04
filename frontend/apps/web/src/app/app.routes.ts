import type { Route } from '@angular/router';
import { authGuard } from '@myapp/auth/data-access';

/** Paths are English (see APP_PATHS in @myapp/shared/util-models). */
export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    loadChildren: () =>
      import('@myapp/marketing/feature-landing').then((m) => m.landingRoutes),
  },
  {
    path: 'cv',
    loadChildren: () =>
      import('@myapp/marketing/feature-cv').then((m) => m.cvRoutes),
  },
  {
    path: 'app',
    canMatch: [authGuard],
    loadChildren: () =>
      import('@myapp/dashboard/feature-shell').then((m) => m.dashboardRoutes),
  },
  {
    // /login and /register (one route matcher inside).
    path: '',
    loadChildren: () =>
      import('@myapp/auth/feature-auth').then((m) => m.authRoutes),
  },
  { path: '**', redirectTo: '' },
];
