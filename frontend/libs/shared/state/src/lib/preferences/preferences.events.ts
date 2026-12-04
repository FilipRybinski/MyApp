import { type } from '@ngrx/signals';
import { eventGroup } from '@ngrx/signals/events';
import type { AppTheme, Language } from '@myapp/shared/util-models';

/**
 * Everything that can happen to the user's preferences. Components dispatch
 * these (injectDispatch); PreferencesStore reduces them into state.
 */
export const preferencesEvents = eventGroup({
  source: 'Preferences',
  events: {
    themeSelected: type<AppTheme>(),
    themeToggled: type<void>(),
    languageSelected: type<Language>(),
    languageToggled: type<void>(),
  },
});
