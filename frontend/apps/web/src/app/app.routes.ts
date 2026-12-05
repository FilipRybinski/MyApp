import type { Route } from '@angular/router';
import {
  authGuard,
  featureGuard,
  guestGuard,
  publicGuard,
} from '@myapp/auth/data-access';

/**
 * Paths are English (see APP_PATHS in @myapp/shared/util-models). Every route
 * declares who may open it (publicGuard, guestGuard, authGuard, featureGuard)
 * on itself or a parent: app.routes.spec.ts fails otherwise.
 */
export const appRoutes: Route[] = [
  {
    // Landing page only for guests: a signed-in user goes to /app/dashboard.
    path: '',
    pathMatch: 'full',
    canMatch: [guestGuard],
    loadChildren: () =>
      import('@myapp/marketing/feature-landing').then((m) => m.landingRoutes),
  },
  {
    path: 'cv',
    canMatch: [publicGuard],
    loadChildren: () =>
      import('@myapp/marketing/feature-cv').then((m) => m.cvRoutes),
  },
  {
    // The panel: signed-in users, while the `dashboard` flag is on.
    path: 'app',
    canMatch: [authGuard, featureGuard('dashboard')],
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
