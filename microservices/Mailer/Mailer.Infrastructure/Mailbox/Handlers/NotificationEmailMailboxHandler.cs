using Mailer.Contracts;
using Mailer.Core.Abstractions;
using Mailer.Infrastructure.Mailbox.Rendering;
using Mailer.Infrastructure.Mailbox.Sending;

namespace Mailer.Infrastructure.Mailbox.Handlers;

internal sealed class NotificationEmailMailboxHandler(
    IEmailTemplateRenderer renderer,
    IEmailComposer composer,
    IEmailSender sender) : IMailboxHandler<NotificationEmail>
{
    public Task HandleAsync(NotificationEmail message, CancellationToken cancellationToken)
    {
        var language = EmailLanguages.Parse(message.Language);
        var email = renderer.Render(EmailTemplate.Notification, language, $"{message.NotificationTitle} – FR-TECH", new Dictionary<string, object?>
        {
            ["name"] = message.Name,
            ["notification_label"] = message.NotificationLabel,
            ["notification_title"] = message.NotificationTitle,
            ["notification_text"] = message.NotificationText,
            ["cta_url"] = message.CtaUrl,
            ["cta_label"] = message.CtaLabel,
            ["preheader"] = message.Preheader ?? message.NotificationText,
            // User content: the templates print it with {{ }}, so it is HTML-escaped.
            ["message"] = message.Message,
            ["sender_name"] = message.SenderName,
            ["sender_initials"] = message.SenderInitials,
            ["sent_at"] = message.SentAt is { } sentAt ? language.FormatDate(sentAt) : null,
            ["unsubscribe_url"] = message.UnsubscribeUrl,
        });

        return sender.SendAsync(composer.Compose(message.Email, message.Name, email), cancellationToken);
    }
}
