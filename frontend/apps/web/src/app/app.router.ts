import type { EnvironmentProviders } from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
} from '@angular/router';

import { appRoutes } from './app.routes';

/**
 * The app's router. Lazy routes are preloaded in the background after the
 * start, so the first click on a section does not wait for its code.
 */
export function provideAppRouter(): EnvironmentProviders {
  return provideRouter(
    appRoutes,
    withComponentInputBinding(),
    withInMemoryScrolling({
      anchorScrolling: 'enabled',
      scrollPositionRestoration: 'enabled',
    }),
    withPreloading(PreloadAllModules),
  );
}
