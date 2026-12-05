using MassTransit;
using Mailer.Contracts;
using Mailer.Core.Abstractions;

namespace Mailer.Infrastructure.RabbitMQ.Consumers;

internal sealed class NotificationEmailConsumer(IMailboxHandler<NotificationEmail> handler) : IConsumer<NotificationEmail>
{
    public Task Consume(ConsumeContext<NotificationEmail> context) => handler.HandleAsync(context.Message, context.CancellationToken);
}
