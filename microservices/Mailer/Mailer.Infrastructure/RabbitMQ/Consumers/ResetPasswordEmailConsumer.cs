using MassTransit;
using Mailer.Contracts;
using Mailer.Core.Abstractions;

namespace Mailer.Infrastructure.RabbitMQ.Consumers;

internal sealed class ResetPasswordEmailConsumer(IMailboxHandler<ResetPasswordEmail> handler) : IConsumer<ResetPasswordEmail>
{
    public Task Consume(ConsumeContext<ResetPasswordEmail> context) => handler.HandleAsync(context.Message, context.CancellationToken);
}
