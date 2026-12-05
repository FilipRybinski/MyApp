using MimeKit;

namespace Mailer.Infrastructure.Mailbox.Sending;

internal interface IEmailSender
{
    Task SendAsync(MimeMessage message, CancellationToken cancellationToken);
}
