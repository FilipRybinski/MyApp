/** Languages of the UI. */
export type Language = 'pl' | 'en';

export const LANGUAGES: readonly Language[] = ['pl', 'en'];
export const DEFAULT_LANGUAGE: Language = 'pl';

export function isLanguage(value: unknown): value is Language {
  return value === 'pl' || value === 'en';
}
