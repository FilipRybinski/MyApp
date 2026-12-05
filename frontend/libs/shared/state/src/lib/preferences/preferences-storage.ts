import {
  DEFAULT_LANGUAGE,
  isLanguage,
  isThemePreference,
  type ThemePreference,
  type UserPreferences,
} from '@myapp/shared/util-models';

/** localStorage keys; `theme` is also read by the inline script in index.html. */
const THEME_STORAGE_KEY = 'theme';
const LANGUAGE_STORAGE_KEY = 'lang';
const EMAIL_NOTIFICATIONS_STORAGE_KEY = 'emailNotifications';

/** FR-TECH starts dark. */
const DEFAULT_THEME: ThemePreference = 'dark';

/**
 * The user's preferences. A copy always lives in localStorage (guests have
 * only that); for a signed-in user the server copy wins (PreferencesSync in
 * auth data-access).
 */
export type PreferencesState = UserPreferences;

/** Stored preferences, or the defaults (also when storage is unavailable). */
export function readStoredPreferences(): PreferencesState {
  const theme = readItem(THEME_STORAGE_KEY);
  const language = readItem(LANGUAGE_STORAGE_KEY);
  return {
    theme: isThemePreference(theme) ? theme : DEFAULT_THEME,
    language: isLanguage(language) ? language : DEFAULT_LANGUAGE,
    emailNotifications: readItem(EMAIL_NOTIFICATIONS_STORAGE_KEY) !== 'false',
  };
}

export function storePreferences(state: PreferencesState): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, state.language);
    localStorage.setItem(
      EMAIL_NOTIFICATIONS_STORAGE_KEY,
      String(state.emailNotifications),
    );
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
