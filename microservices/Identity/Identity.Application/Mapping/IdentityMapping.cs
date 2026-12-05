using Identity.Core.DTO;
using Identity.Core.Entities;
using Identity.Core.Preferences;

namespace Identity.Application.Mapping;

public static class IdentityMapping
{
    /// <summary><see cref="_Identity.Preferences"/> must be loaded; missing preferences are shown as the defaults.</summary>
    public static IdentityDto ToDto(this _Identity identity) =>
        new(identity.Id, identity.Email, identity.Name, identity.Surname, identity.Preferences.ToDto());

    public static PreferencesDto ToDto(this UserPreferences? preferences) =>
        preferences is null
            ? DefaultPreferences
            : new(PreferenceValues.ToValue(preferences.Theme), PreferenceValues.ToValue(preferences.Language), preferences.EmailNotifications);

    private static readonly PreferencesDto DefaultPreferences = new(
        PreferenceValues.ToValue(UserPreferences.DefaultTheme),
        PreferenceValues.ToValue(UserPreferences.DefaultLanguage),
        UserPreferences.DefaultEmailNotifications);
}
