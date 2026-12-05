using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Mailer.Core.Configuration;
using Microsoft.Extensions.Options;
using MimeKit;

namespace Mailer.Infrastructure.Mailbox.Sending;

/// <summary>
/// Sends over SMTP with a fresh connection per message: no shared client to break when the server
/// drops an idle connection, and no locking between consumers running in parallel.
/// </summary>
internal sealed class SmtpEmailSender(IOptions<MailboxConfiguration> options) : IEmailSender
{
    public async Task SendAsync(MimeMessage message, CancellationToken cancellationToken)
    {
        var configuration = options.Value;
        using var client = new SmtpClient();
        // Auto: implicit TLS on 465, STARTTLS when the server offers it (587).
        await client.ConnectAsync(configuration.Host, configuration.Port, SecureSocketOptions.Auto, cancellationToken);
        if (!string.IsNullOrEmpty(configuration.Login))
        {
            await client.AuthenticateAsync(configuration.Login, configuration.Password, cancellationToken);
        }

        await client.SendAsync(new SendRequest(message), cancellationToken);
        await client.DisconnectAsync(true, cancellationToken);
    }
}
