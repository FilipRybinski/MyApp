namespace Identity.Core.Configuration;

/// <summary>Frontend pages that e-mail links open; the token is appended as <c>?token=…</c>.</summary>
public sealed class AccountLinksConfiguration
{
    /// <summary>E.g. https://fr-tech.pl/confirm-email.</summary>
    public string ConfirmEmailUrl { get; set; } = string.Empty;

    /// <summary>E.g. https://fr-tech.pl/reset-password.</summary>
    public string ResetPasswordUrl { get; set; } = string.Empty;

    /// <summary>E.g. https://fr-tech.pl/unsubscribe: page that turns off e-mail notifications (link in notification e-mails).</summary>
    public string UnsubscribeUrl { get; set; } = string.Empty;
}
