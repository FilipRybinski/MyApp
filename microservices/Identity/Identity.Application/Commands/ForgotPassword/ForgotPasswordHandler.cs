using Identity.Application.Messages;
using Identity.Application.Services;
using Identity.Core.Entities;
using Identity.Core.Repositories;
using Shared.Core.Abstractions;

namespace Identity.Application.Commands.ForgotPassword;

public sealed class ForgotPasswordHandler(
    IUserIdentityRepository userIdentityRepository,
    IMessagePublisher publisher,
    IUnitOfWork unitOfWork) : ICommandHandler<ForgotPassword>
{
    public async Task HandleAsync(ForgotPassword command, CancellationToken cancellationToken)
    {
        var user = await userIdentityRepository.GetByEmailAsync(_Identity.NormalizeEmail(command.Email), cancellationToken);

        // Unknown e-mail: same answer as for a known one, so the form does not reveal who has an account.
        if (user is null) return;

        // Queued, not sent here: the answer does not depend on ActionTokens or Mailer, and a cooldown is
        // decided in the background (the user sees the same answer either way).
        await publisher.PublishAsync(
            new SendAccountEmail(Guid.CreateVersion7(), user.Id, AccountEmailKind.PasswordReset), cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
