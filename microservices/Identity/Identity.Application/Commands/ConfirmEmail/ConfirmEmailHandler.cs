using ActionTokens.Contracts;
using Identity.Application.Services;
using Identity.Core.Exceptions;
using Identity.Core.Repositories;
using Shared.Core.Abstractions;

namespace Identity.Application.Commands.ConfirmEmail;

public sealed class ConfirmEmailHandler(
    IActionTokensClient actionTokens,
    IUserIdentityRepository userIdentityRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<ConfirmEmail>
{
    public async Task HandleAsync(ConfirmEmail command, CancellationToken cancellationToken)
    {
        const ActionTokenPurpose purpose = ActionTokenPurpose.EmailConfirmation;
        var userId = await actionTokens.CheckAsync(purpose, command.Token, cancellationToken)
                     ?? throw new InvalidAccountLinkException();

        // Change first, consume last, in one transaction: a token used in the meantime rolls the change back,
        // and a failed change leaves the link usable.
        await unitOfWork.ExecuteInTransactionAsync(async ct =>
        {
            // False: the account was deleted after the link was sent.
            if (!await userIdentityRepository.ConfirmEmailAsync(userId, timeProvider.GetUtcNow().UtcDateTime, ct))
            {
                throw new InvalidAccountLinkException();
            }

            await actionTokens.ConsumeCheckedAsync(purpose, command.Token, userId, ct);
        }, cancellationToken);
    }
}
