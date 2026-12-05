using MassTransit;
using Mailer.Contracts;
using Mailer.Core.Abstractions;

namespace Mailer.Infrastructure.RabbitMQ.Consumers;

internal sealed class ConfirmationEmailConsumer(IMailboxHandler<ConfirmationEmail> handler) : IConsumer<ConfirmationEmail>
{
    public Task Consume(ConsumeContext<ConfirmationEmail> context) => handler.HandleAsync(context.Message, context.CancellationToken);
}
