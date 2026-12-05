namespace Mailer.Core.Configuration;

public sealed class MailboxConfiguration
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;
    public string Login { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;

    /// <summary>Display name in "From".</summary>
    public string SenderName { get; set; } = "FR-TECH";

    /// <summary>Address in "From"; empty uses <see cref="Login"/>.</summary>
    public string SenderAddress { get; set; } = string.Empty;

    /// <summary>
    /// When set, messages are saved as .eml files in this folder instead of being sent over SMTP.
    /// For development: open the files in a mail client or a browser to check the result.
    /// </summary>
    public string PickupDirectory { get; set; } = string.Empty;
}
