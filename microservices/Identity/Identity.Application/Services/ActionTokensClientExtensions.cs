using ActionTokens.Contracts;
using Identity.Core.Exceptions;

namespace Identity.Application.Services;

internal static class ActionTokensClientExtensions
{
    /// <summary>
    /// Uses a token checked earlier with <see cref="IActionTokensClient.CheckAsync"/>; throws
    /// <see cref="InvalidAccountLinkException"/> when it was used in the meantime or belongs to someone else.
    /// </summary>
    public static async Task ConsumeCheckedAsync(
        this IActionTokensClient actionTokens, ActionTokenPurpose purpose, string token, Guid expectedUserId,
        CancellationToken cancellationToken)
    {
        if (await actionTokens.ConsumeAsync(purpose, token, cancellationToken) != expectedUserId)
        {
            throw new InvalidAccountLinkException();
        }
    }
}
