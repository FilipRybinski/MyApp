import { type } from '@ngrx/signals';
import { eventGroup } from '@ngrx/signals/events';
import type {
  Language,
  ThemePreference,
  UserPreferences,
} from '@myapp/shared/util-models';

/**
 * Everything that can happen to the user's preferences. Components dispatch
 * these (injectDispatch); PreferencesStore reduces them into state.
 */
export const preferencesEvents = eventGroup({
  source: 'Preferences',
  events: {
    themeSelected: type<ThemePreference>(),
    /** Top-bar sun/moon: from what is on screen to the other fixed theme. */
    themeToggled: type<void>(),
    languageSelected: type<Language>(),
    languageToggled: type<void>(),
    emailNotificationsChanged: type<boolean>(),
    /**
     * The server copy (sign-in, app start, or a rollback after a failed
     * save). Not a user change, so it is not saved back.
     */
    serverPreferencesLoaded: type<UserPreferences>(),
    /** The device switched between light and dark (`prefers-color-scheme`). */
    systemThemeChanged: type<boolean>(),
  },
});
