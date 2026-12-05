using Identity.Core.Preferences;

namespace Identity.Core.Entities;

/// <summary>
/// UI and e-mail preferences of one user (BACKEND-FR-TECH § 2.5), kept in their own table in a 1–1 relation
/// with <see cref="_Identity"/>: the primary key is also the foreign key to the user.
/// </summary>
public class UserPreferences
{
    public const UserTheme DefaultTheme = UserTheme.Dark;
    public const UserLanguage DefaultLanguage = UserLanguage.Pl;
    public const bool DefaultEmailNotifications = true;

    private UserPreferences()
    {
    }

    public UserPreferences(Guid userId, UserTheme theme, UserLanguage language, bool emailNotifications, DateTime now)
    {
        UserId = userId;
        Theme = theme;
        Language = language;
        EmailNotifications = emailNotifications;
        UpdatedAt = now;
    }

    public Guid UserId { get; private set; }
    public UserTheme Theme { get; private set; }

    /// <summary>Language of the UI; later also selects the language of e-mails.</summary>
    public UserLanguage Language { get; private set; }

    /// <summary>Whether the user wants e-mails about new notifications.</summary>
    public bool EmailNotifications { get; private set; }

    public DateTime UpdatedAt { get; private set; }

    public virtual _Identity User { get; private set; } = null!;

    /// <summary>Defaults for a new account: dark theme, the given language (Polish when unknown), e-mails on.</summary>
    public static UserPreferences CreateDefault(Guid userId, UserLanguage? language, DateTime now) =>
        new(userId, DefaultTheme, language ?? DefaultLanguage, DefaultEmailNotifications, now);

    /// <summary>
    /// Partial update: only the given values change. Returns false when nothing changed,
    /// so repeating the same request does not write to the database.
    /// </summary>
    public bool Update(UserTheme? theme, UserLanguage? language, bool? emailNotifications, DateTime now)
    {
        var changed = false;
        if (theme is { } newTheme && newTheme != Theme)
        {
            Theme = newTheme;
            changed = true;
        }

        if (language is { } newLanguage && newLanguage != Language)
        {
            Language = newLanguage;
            changed = true;
        }

        if (emailNotifications is { } newEmailNotifications && newEmailNotifications != EmailNotifications)
        {
            EmailNotifications = newEmailNotifications;
            changed = true;
        }

        if (changed)
        {
            UpdatedAt = now;
        }

        return changed;
    }
}
