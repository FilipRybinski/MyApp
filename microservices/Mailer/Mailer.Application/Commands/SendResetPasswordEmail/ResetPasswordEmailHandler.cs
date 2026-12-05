using Mailer.Contracts;
using Mailer.Core.Repositories;
using Shared.Core.Abstractions;

namespace Mailer.Application.Commands.SendResetPasswordEmail;

/// <summary>Queues the message (transactional outbox); a RabbitMQ consumer renders and sends it.</summary>
public sealed class ResetPasswordEmailHandler(IMailerOutBoxRepository mailerOutBoxRepository) : ICommandHandler<ResetPasswordEmail>
{
    public Task HandleAsync(ResetPasswordEmail command, CancellationToken cancellationToken) =>
        mailerOutBoxRepository.HandlePublishAsync(command, cancellationToken);
}
