import type { Language } from './language';
import type { ThemePreference } from './theme';

/** The user's preferences (IdentityDto.preferences, SPEC § 4.9). */
export interface UserPreferences {
  theme: ThemePreference;
  language: Language;
  emailNotifications: boolean;
}
