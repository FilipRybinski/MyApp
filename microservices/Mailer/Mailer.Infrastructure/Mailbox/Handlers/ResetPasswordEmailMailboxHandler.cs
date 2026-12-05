using Mailer.Contracts;
using Mailer.Core.Abstractions;
using Mailer.Infrastructure.Mailbox.Rendering;
using Mailer.Infrastructure.Mailbox.Sending;

namespace Mailer.Infrastructure.Mailbox.Handlers;

internal sealed class ResetPasswordEmailMailboxHandler(
    IEmailTemplateRenderer renderer,
    IEmailComposer composer,
    IEmailSender sender) : IMailboxHandler<ResetPasswordEmail>
{
    public const string Subject = "Reset hasła – FR-TECH";
    public const string EnglishSubject = "Password reset – FR-TECH";

    public Task HandleAsync(ResetPasswordEmail message, CancellationToken cancellationToken)
    {
        var language = EmailLanguages.Parse(message.Language);
        var subject = language == EmailLanguage.En ? EnglishSubject : Subject;
        var email = renderer.Render(EmailTemplate.ResetPassword, language, subject, new Dictionary<string, object?>
        {
            ["name"] = message.Name,
            ["email"] = message.Email,
            ["reset_url"] = message.ResetUrl,
            ["expires_in"] = language.FormatDuration(message.ValidFor),
            ["request_info"] = message.RequestInfo,
        });

        return sender.SendAsync(composer.Compose(message.Email, message.Name, email), cancellationToken);
    }
}
