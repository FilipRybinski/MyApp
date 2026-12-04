import {
  DEFAULT_LANGUAGE,
  isLanguage,
  type AppTheme,
  type Language,
} from '@myapp/shared/util-models';

/** localStorage keys; `theme` is also read by the inline script in index.html. */
const THEME_STORAGE_KEY = 'theme';
const LANGUAGE_STORAGE_KEY = 'lang';

/** FR-TECH starts dark. */
const DEFAULT_THEME: AppTheme = 'dark';

export interface PreferencesState {
  theme: AppTheme;
  language: Language;
}

function isAppTheme(value: unknown): value is AppTheme {
  return value === 'light' || value === 'dark';
}

/** Stored preferences, or the defaults (also when storage is unavailable). */
export function readStoredPreferences(): PreferencesState {
  const theme = readItem(THEME_STORAGE_KEY);
  const language = readItem(LANGUAGE_STORAGE_KEY);
  return {
    theme: isAppTheme(theme) ? theme : DEFAULT_THEME,
    language: isLanguage(language) ? language : DEFAULT_LANGUAGE,
  };
}

export function storePreferences(state: PreferencesState): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, state.language);
  } catch {
    // Private mode etc.: the choice is just not remembered.
  }
}

function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
