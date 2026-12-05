using Mailer.Contracts;
using Mailer.Core.Abstractions;
using Mailer.Infrastructure.Mailbox.Rendering;
using Mailer.Infrastructure.Mailbox.Sending;

namespace Mailer.Infrastructure.Mailbox.Handlers;

internal sealed class ConfirmationEmailMailboxHandler(
    IEmailTemplateRenderer renderer,
    IEmailComposer composer,
    IEmailSender sender) : IMailboxHandler<ConfirmationEmail>
{
    public const string Subject = "Potwierdź swój adres e-mail – FR-TECH";
    public const string EnglishSubject = "Confirm your e-mail address – FR-TECH";

    public Task HandleAsync(ConfirmationEmail message, CancellationToken cancellationToken)
    {
        var language = EmailLanguages.Parse(message.Language);
        var subject = language == EmailLanguage.En ? EnglishSubject : Subject;
        var email = renderer.Render(EmailTemplate.ConfirmEmail, language, subject, new Dictionary<string, object?>
        {
            ["name"] = message.Name,
            ["email"] = message.Email,
            ["confirm_url"] = message.ConfirmUrl,
            ["expires_in"] = language.FormatDuration(message.ValidFor),
        });

        return sender.SendAsync(composer.Compose(message.Email, message.Name, email), cancellationToken);
    }
}
