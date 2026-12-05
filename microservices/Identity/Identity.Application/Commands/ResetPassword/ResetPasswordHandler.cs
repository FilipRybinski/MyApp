using ActionTokens.Contracts;
using Identity.Application.Security;
using Identity.Application.Services;
using Identity.Core.Exceptions;
using Identity.Core.Repositories;
using Microsoft.Extensions.Logging;
using Shared.Core.Abstractions;

namespace Identity.Application.Commands.ResetPassword;

public sealed class ResetPasswordHandler(
    IActionTokensClient actionTokens,
    IUserIdentityRepository userIdentityRepository,
    IPasswordManager passwordManager,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider,
    ILogger<ResetPasswordHandler> logger) : ICommandHandler<ResetPassword>
{
    public async Task HandleAsync(ResetPassword command, CancellationToken cancellationToken)
    {
        const ActionTokenPurpose purpose = ActionTokenPurpose.PasswordReset;
        var userId = await actionTokens.CheckAsync(purpose, command.Token, cancellationToken)
                     ?? throw new InvalidAccountLinkException();

        // Hash outside the transaction: it is slow on purpose and must not hold the row lock.
        var securedPassword = passwordManager.Secure(command.Password);

        // Change first, consume last, in one transaction: two requests with the same link both pass the check,
        // but the row lock orders them and the second one's consume fails, rolling its change back.
        await unitOfWork.ExecuteInTransactionAsync(async ct =>
        {
            if (!await userIdentityRepository.ResetPasswordAsync(userId, securedPassword, timeProvider.GetUtcNow().UtcDateTime, ct))
            {
                throw new InvalidAccountLinkException();
            }

            await actionTokens.ConsumeCheckedAsync(purpose, command.Token, userId, ct);
        }, cancellationToken);

        // Clean-up only: the reset confirmed the address, so a pending confirmation link changes nothing any more.
        // The password is already changed, so a failure here must not fail the request.
        try
        {
            await actionTokens.RevokeAsync(ActionTokenPurpose.EmailConfirmation, userId, cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            logger.LogWarning(exception, "Confirmation links of user {UserId} were not revoked after a password reset", userId);
        }
    }
}
