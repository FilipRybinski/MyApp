import { DOCUMENT } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  type ApplicationConfig,
  computed,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  type Signal,
} from '@angular/core';
import {
  AuthStore,
  credentialsInterceptor,
  PreferencesSync,
} from '@myapp/auth/data-access';
import { NotificationBell } from '@myapp/notifications/feature-bell';
import { PreferencesStore } from '@myapp/shared/state';
import { FeatureFlags } from '@myapp/shared/data-access-feature-flags';
import { HEADER_ACTIONS, VISITOR, type Visitor } from '@myapp/shared/ui-layout';
import { provideGsap, provideZard } from '@myapp/shared/ui';
import { createQueryClient } from '@myapp/shared/util-config';
import {
  acceptLanguageInterceptor,
  provideI18n,
} from '@myapp/shared/util-i18n';
import { provideTanStackQuery } from '@tanstack/angular-query';
import { withDevtools } from '@tanstack/angular-query-devtools';

import { provideAppRouter } from './app.router';
import { apiErrorInterceptor } from './errors/api-error-toasts';
import { provideNativeApiBaseUrl } from './native/native-platform';
import { provideAppPwa } from './pwa/app-updates';
import { hideSplash, START_TIMEOUT_MS, withTimeout } from './splash';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppRouter(),
    // Fetch API backend: the default HttpBackend since Angular 22. Backend
    // errors end up in a snackbar (apiErrorInterceptor, SPEC § 4.10).
    provideHttpClient(
      withInterceptors([
        credentialsInterceptor,
        acceptLanguageInterceptor,
        apiErrorInterceptor,
      ]),
    ),
    // Buttons on the right of every top bar (the shared layouts cannot
    // import domain libs): the notification bell.
    { provide: HEADER_ACTIONS, useValue: [NotificationBell] },
    // Public navbar and footer: no guest options when signed in, "Dashboard"
    // while the panel (flag `dashboard`) is on.
    { provide: VISITOR, useFactory: visitorFromSession },
    // Gateway URL: same origin in the browser, absolute in the native apps.
    provideNativeApiBaseUrl(),
    // Request cache for server data; devtools only in development builds.
    provideTanStackQuery(createQueryClient, withDevtools()),
    provideZard(),
    // Smooth scrolling to in-page anchors (GSAP is loaded on first use).
    provideGsap(),
    provideI18n(),
    // Global preferences (theme, language) applied before the first render.
    provideAppInitializer(() => {
      inject(PreferencesStore);
    }),
    // In parallel: who is signed in (the session is an HttpOnly cookie) and
    // which features are on (feature flags), so the guards know what the user
    // may open. Never fails; a slow backend lets the app in as a guest with
    // the default flags. Then the splash goes.
    provideAppInitializer(() => {
      inject(PreferencesSync);
      const document = inject(DOCUMENT);
      const start = Promise.all([
        inject(AuthStore).restoreSession(),
        inject(FeatureFlags).load(),
      ]);
      return withTimeout(start, START_TIMEOUT_MS).then(() => {
        void hideSplash(document);
      });
    }),
    // Installable app: service worker (production web only) + "new version" toast.
    provideAppPwa(),
  ],
};

/** VISITOR for the shared public layouts, from the session and the flags. */
function visitorFromSession(): Signal<Visitor> {
  const auth = inject(AuthStore);
  const flags = inject(FeatureFlags);
  return computed(() => ({
    signedIn: auth.isAuthenticated(),
    hasPanel: auth.isAuthenticated() && flags.flags().dashboard,
  }));
}
