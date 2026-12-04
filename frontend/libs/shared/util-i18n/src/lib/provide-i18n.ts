import {
  type EnvironmentProviders,
  isDevMode,
  makeEnvironmentProviders,
  Service,
} from '@angular/core';
import { TitleStrategy } from '@angular/router';
import {
  provideTransloco,
  provideTranslocoScope,
  type Translation,
  type TranslocoLoader,
} from '@jsverse/transloco';
import {
  DEFAULT_LANGUAGE,
  isLanguage,
  LANGUAGES,
  type Language,
} from '@myapp/shared/util-models';

import { TranslatedTitleStrategy } from './title-strategy';

/** Lazy importers of one translation file per language. */
export type TranslationImporters = Record<
  Language,
  () => Promise<{ default: Translation }>
>;

const commonImporters: TranslationImporters = {
  pl: () => import('../i18n/pl.json'),
  en: () => import('../i18n/en.json'),
};

/** Loads the common translation file; views bring their own (provideI18nScope). */
@Service()
class CommonTranslationLoader implements TranslocoLoader {
  getTranslation(lang: string): Promise<Translation> {
    const importer =
      commonImporters[isLanguage(lang) ? lang : DEFAULT_LANGUAGE];
    return importer().then((module) => module.default);
  }
}

/**
 * App-level i18n: Transloco and translated titles. The active language is
 * global state (PreferencesStore in @myapp/shared/state).
 */
export function provideI18n(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideTransloco({
      config: {
        availableLangs: [...LANGUAGES],
        defaultLang: DEFAULT_LANGUAGE,
        fallbackLang: DEFAULT_LANGUAGE,
        missingHandler: { useFallbackTranslation: true, logMissingKey: true },
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: CommonTranslationLoader,
    }),
    { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
  ]);
}

/**
 * Translations of one view, loaded only when the view is used. Put it in the
 * `providers` of the view's route; keys are then `<scope>.<key>`.
 */
export function provideI18nScope(
  scope: string,
  importers: TranslationImporters,
) {
  const loader: Record<string, () => Promise<Translation>> = Object.fromEntries(
    LANGUAGES.map((lang) => [
      lang,
      () => importers[lang]().then((module) => module.default),
    ]),
  );
  return provideTranslocoScope({ scope, loader });
}
