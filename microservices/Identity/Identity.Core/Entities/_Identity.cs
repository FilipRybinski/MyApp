namespace Identity.Core.Entities;

public class _Identity
{
    /// <param name="termsVersion">Version of the terms and privacy policy the user accepted when signing up.</param>
    public _Identity(string email, string password, string name, string surname, Guid roleId, string termsVersion)
    {
        // Version 7 GUIDs are time-ordered: new rows land at the end of the primary key index
        // instead of at random pages, and the id is known before the row is saved.
        Id = Guid.CreateVersion7();
        Email = NormalizeEmail(email);
        Password = password;
        Name = name.Trim();
        Surname = surname.Trim();
        RoleId = roleId;
        CreatedAt = DateTime.UtcNow;
        TermsAcceptedAt = CreatedAt;
        TermsVersion = termsVersion;
    }

    public Guid Id { get; private set; }
    public string Email { get; private set; }
    public string Password { get; private set; }
    public string Name { get; private set; }
    public string Surname { get; private set; }
    public Guid RoleId { get; private set; }
    public DateTime CreatedAt { get; private set; }

    /// <summary>When the user accepted the terms and privacy policy (UTC); null for accounts from before consent was recorded.</summary>
    public DateTime? TermsAcceptedAt { get; private set; }

    /// <summary>Version of the accepted terms (<see cref="Configuration.TermsConfiguration.CurrentVersion"/> at sign-up).</summary>
    public string? TermsVersion { get; private set; }

    /// <summary>When the user confirmed the e-mail address; null until then. Unconfirmed accounts cannot sign in.</summary>
    public DateTime? EmailConfirmedAt { get; private set; }

    public bool IsEmailConfirmed => EmailConfirmedAt is not null;

    public virtual Role Role { get; private set; }

    /// <summary>Preferences in their own table (1–1). Loaded only where needed; set for a new user by <see cref="SetPreferences"/>.</summary>
    public virtual UserPreferences? Preferences { get; private set; }

    /// <summary>Attaches the preferences of a new user, so both rows are inserted in one transaction.</summary>
    public void SetPreferences(UserPreferences preferences)
    {
        if (preferences.UserId != Id)
        {
            throw new ArgumentException("Preferences belong to another user.", nameof(preferences));
        }

        Preferences = preferences;
    }

    /// <summary>
    /// E-mail addresses are compared case-insensitively: they are stored trimmed and in lower case,
    /// so a plain unique index enforces uniqueness and serves lookups.
    /// </summary>
    public static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}
