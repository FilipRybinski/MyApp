using ActionTokens.Application.Security;
using ActionTokens.Contracts;
using ActionTokens.Core.Exceptions;
using ActionTokens.Core.Repositories;
using Shared.Core.Abstractions;

namespace ActionTokens.Application.Handlers;

/// <summary>Reads a usable token without using it (see <see cref="CheckActionToken"/>).</summary>
public sealed class CheckActionTokenHandler(
    IActionTokenRepository repository,
    TimeProvider timeProvider) : IQueryHandler<CheckActionToken, CheckedActionToken>
{
    public async Task<CheckedActionToken> HandleAsync(CheckActionToken query, CancellationToken cancellationToken)
    {
        if (!TokenSecret.LooksValid(query.Token))
        {
            throw new InvalidActionTokenException();
        }

        var token = await repository.FindUsableAsync(
            query.Purpose, TokenSecret.Hash(query.Token.Trim()), timeProvider.GetUtcNow().UtcDateTime, cancellationToken);

        return token is { } found
            ? new CheckedActionToken(found.SubjectId, found.ExpiresAt)
            : throw new InvalidActionTokenException();
    }
}
