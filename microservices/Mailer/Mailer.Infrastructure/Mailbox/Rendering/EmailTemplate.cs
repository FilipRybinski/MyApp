namespace Mailer.Infrastructure.Mailbox.Rendering;

/// <summary>Templates from frontend/.fr-tech-design/emails, embedded in this assembly (HTML + text each).</summary>
internal enum EmailTemplate
{
    Base,
    ConfirmEmail,
    ResetPassword,
    Notification,
}

internal static class EmailTemplateNames
{
    public static string FileName(this EmailTemplate template) => template switch
    {
        EmailTemplate.Base => "base",
        EmailTemplate.ConfirmEmail => "confirm-email",
        EmailTemplate.ResetPassword => "reset-password",
        EmailTemplate.Notification => "notification",
        _ => throw new ArgumentOutOfRangeException(nameof(template), template, null),
    };
}
