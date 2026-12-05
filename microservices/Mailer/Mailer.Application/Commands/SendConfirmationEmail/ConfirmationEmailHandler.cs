using Mailer.Contracts;
using Mailer.Core.Repositories;
using Shared.Core.Abstractions;

namespace Mailer.Application.Commands.SendConfirmationEmail;

/// <summary>Queues the message (transactional outbox); a RabbitMQ consumer renders and sends it.</summary>
public sealed class ConfirmationEmailHandler(IMailerOutBoxRepository mailerOutBoxRepository) : ICommandHandler<ConfirmationEmail>
{
    public Task HandleAsync(ConfirmationEmail command, CancellationToken cancellationToken) =>
        mailerOutBoxRepository.HandlePublishAsync(command, cancellationToken);
}
