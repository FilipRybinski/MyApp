using Mailer.Core.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;

namespace Mailer.Infrastructure.Mailbox.Sending;

/// <summary>Development: saves messages as .eml files instead of sending them.</summary>
internal sealed class PickupDirectoryEmailSender(
    IOptions<MailboxConfiguration> options,
    IHostEnvironment environment,
    ILogger<PickupDirectoryEmailSender> logger) : IEmailSender
{
    public async Task SendAsync(MimeMessage message, CancellationToken cancellationToken)
    {
        var directory = Path.GetFullPath(options.Value.PickupDirectory, environment.ContentRootPath);
        Directory.CreateDirectory(directory);

        var path = Path.Combine(directory, $"{DateTime.UtcNow:yyyyMMdd-HHmmss}-{Guid.NewGuid():N}.eml");
        await message.WriteToAsync(path, cancellationToken);
        logger.LogInformation("E-mail \"{Subject}\" to {Recipient} saved to {Path}", message.Subject, message.To, path);
    }
}
