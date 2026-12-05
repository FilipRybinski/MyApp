using ActionTokens.Application.Security;
using ActionTokens.Contracts;
using ActionTokens.Core.Exceptions;
using ActionTokens.Core.Repositories;
using Shared.Core.Abstractions;

namespace ActionTokens.Application.Handlers;

public sealed class ConsumeActionTokenHandler(
    IActionTokenRepository repository,
    TimeProvider timeProvider) : IQueryHandler<ConsumeActionToken, ConsumedActionToken>
{
    public async Task<ConsumedActionToken> HandleAsync(ConsumeActionToken query, CancellationToken cancellationToken)
    {
        if (!TokenSecret.LooksValid(query.Token))
        {
            throw new InvalidActionTokenException();
        }

        var subjectId = await repository.TryConsumeAsync(
            query.Purpose,
            TokenSecret.Hash(query.Token.Trim()),
            timeProvider.GetUtcNow().UtcDateTime,
            cancellationToken);

        return subjectId is { } id ? new ConsumedActionToken(id) : throw new InvalidActionTokenException();
    }
}
