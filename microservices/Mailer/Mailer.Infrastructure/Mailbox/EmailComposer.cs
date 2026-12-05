using Mailer.Core.Configuration;
using Mailer.Infrastructure.Mailbox.Rendering;
using Microsoft.Extensions.Options;
using MimeKit;

namespace Mailer.Infrastructure.Mailbox;

internal interface IEmailComposer
{
    MimeMessage Compose(string recipientEmail, string? recipientName, RenderedEmail email);
}

internal sealed class EmailComposer(IOptions<MailboxConfiguration> options) : IEmailComposer
{
    public MimeMessage Compose(string recipientEmail, string? recipientName, RenderedEmail email)
    {
        var configuration = options.Value;
        var senderAddress = string.IsNullOrWhiteSpace(configuration.SenderAddress) ? configuration.Login : configuration.SenderAddress;

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(configuration.SenderName, senderAddress));
        message.To.Add(new MailboxAddress(recipientName ?? string.Empty, recipientEmail));
        message.Subject = email.Subject;
        // Text first, HTML last: clients show the last part they can display.
        message.Body = new BodyBuilder { TextBody = email.Text, HtmlBody = email.Html }.ToMessageBody();
        return message;
    }
}
