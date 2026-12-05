namespace Identity.Core.Configuration;

/// <summary>Terms of service and privacy policy that a new user accepts when signing up.</summary>
public sealed class TermsConfiguration
{
    /// <summary>
    /// Version saved with each new account (<c>TermsVersion</c>). Change it when the terms change,
    /// so it is known which version each user accepted.
    /// </summary>
    public string CurrentVersion { get; set; } = "2026-12-05";
}
