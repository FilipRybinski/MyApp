import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  type ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { AuthStore, credentialsInterceptor } from '@myapp/auth/data-access';
import { PreferencesStore } from '@myapp/shared/state';
import { provideGsap, provideZard } from '@myapp/shared/ui';
import { createQueryClient } from '@myapp/shared/util-config';
import { provideI18n } from '@myapp/shared/util-i18n';
import { provideTanStackQuery } from '@tanstack/angular-query';
import { withDevtools } from '@tanstack/angular-query-devtools';

import { provideAppRouter } from './app.router';
import { provideNativeApiBaseUrl } from './native/native-platform';
import { provideAppPwa } from './pwa/app-updates';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppRouter(),
    // Fetch API backend: the default HttpBackend since Angular 22.
    provideHttpClient(withInterceptors([credentialsInterceptor])),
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
    // Who is signed in (the session is an HttpOnly cookie). Never fails.
    provideAppInitializer(() => inject(AuthStore).restoreSession()),
    // Installable app: service worker (production web only) + "new version" toast.
    provideAppPwa(),
  ],
};
