using Mailer.Contracts;
using Mailer.Core.Repositories;
using Shared.Core.Abstractions;

namespace Mailer.Application.Commands.SendNotificationEmail;

/// <summary>Queues the message (transactional outbox); a RabbitMQ consumer renders and sends it.</summary>
public sealed class NotificationEmailHandler(IMailerOutBoxRepository mailerOutBoxRepository) : ICommandHandler<NotificationEmail>
{
    public Task HandleAsync(NotificationEmail command, CancellationToken cancellationToken) =>
        mailerOutBoxRepository.HandlePublishAsync(command, cancellationToken);
}
