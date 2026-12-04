import { importProvidersFrom } from '@angular/core';
import { type Translation, TranslocoTestingModule } from '@jsverse/transloco';
import { DEFAULT_LANGUAGE, LANGUAGES } from '@myapp/shared/util-models';

import commonPl from '../i18n/pl.json';

/**
 * Transloco for unit tests: synchronous, Polish. View translations are merged
 * under their scope name, e.g. `provideI18nTesting({ landing: landingPl })`
 * makes `landing.hero.badge` available without a scope provider.
 */
export function provideI18nTesting(scopes: Record<string, Translation> = {}) {
  return importProvidersFrom(
    TranslocoTestingModule.forRoot({
      langs: { [DEFAULT_LANGUAGE]: { ...commonPl, ...scopes } },
      preloadLangs: true,
      translocoConfig: {
        availableLangs: [...LANGUAGES],
        defaultLang: DEFAULT_LANGUAGE,
        missingHandler: { logMissingKey: false },
      },
    }),
  );
}

export { translationPaths } from './translation-keys';
