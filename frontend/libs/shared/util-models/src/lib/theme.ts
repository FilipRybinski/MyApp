/** Color theme on screen (`.dark` class on <html>). */
export type AppTheme = 'light' | 'dark';

/** The user's choice: a fixed theme or the device setting (`prefers-color-scheme`). */
export type ThemePreference = AppTheme | 'system';

const THEME_PREFERENCES: readonly ThemePreference[] = [
  'light',
  'dark',
  'system',
];

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}
