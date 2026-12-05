using Identity.Application.Messages;
using Identity.Application.Services;
using Identity.Core.Entities;
using Identity.Core.Repositories;
using Shared.Core.Abstractions;

namespace Identity.Application.Commands.ResendConfirmationEmail;

public sealed class ResendConfirmationEmailHandler(
    IUserIdentityRepository userIdentityRepository,
    IMessagePublisher publisher,
    IUnitOfWork unitOfWork) : ICommandHandler<ResendConfirmationEmail>
{
    public async Task HandleAsync(ResendConfirmationEmail command, CancellationToken cancellationToken)
    {
        var user = await userIdentityRepository.GetByEmailAsync(_Identity.NormalizeEmail(command.Email), cancellationToken);

        // Unknown or already confirmed: nothing to send, and the caller is not told which,
        // so the endpoint cannot be used to find out who has an account.
        if (user is null || user.IsEmailConfirmed) return;

        await publisher.PublishAsync(
            new SendAccountEmail(Guid.CreateVersion7(), user.Id, AccountEmailKind.Confirmation), cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
