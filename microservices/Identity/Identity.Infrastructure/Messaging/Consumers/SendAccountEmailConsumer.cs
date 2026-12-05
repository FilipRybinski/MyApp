using Identity.Application.Messages;
using Identity.Application.Services;
using MassTransit;
using Microsoft.Extensions.Logging;

namespace Identity.Infrastructure.Messaging.Consumers;

/// <summary>
/// Issues the token and hands the e-mail to Mailer. Exceptions (ActionTokens or RabbitMQ unreachable) propagate,
/// so MassTransit retries the message; the outcomes below are final and only logged.
/// </summary>
internal sealed class SendAccountEmailConsumer(
    IAccountEmails accountEmails,
    ILogger<SendAccountEmailConsumer> logger) : IConsumer<SendAccountEmail>
{
    public async Task Consume(ConsumeContext<SendAccountEmail> context)
    {
        var message = context.Message;
        var outcome = await accountEmails.SendAsync(message, context.CancellationToken);

        if (outcome == AccountEmailOutcome.Sent)
        {
            logger.LogInformation("{Kind} e-mail {EmailId} for user {UserId} queued for Mailer", message.Kind, message.Id, message.UserId);
        }
        else
        {
            logger.LogInformation("{Kind} e-mail {EmailId} for user {UserId} skipped: {Outcome}", message.Kind, message.Id, message.UserId, outcome);
        }
    }
}
