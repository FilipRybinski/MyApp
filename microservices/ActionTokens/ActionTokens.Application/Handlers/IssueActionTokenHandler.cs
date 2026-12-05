using ActionTokens.Application.Security;
using ActionTokens.Contracts;
using ActionTokens.Core.Configuration;
using ActionTokens.Core.Entities;
using ActionTokens.Core.Exceptions;
using ActionTokens.Core.Repositories;
using Microsoft.Extensions.Options;
using Shared.Core.Abstractions;

namespace ActionTokens.Application.Handlers;

/// <summary>Issues a token. Returns null when the subject got one for this purpose too recently (cooldown).</summary>
public sealed class IssueActionTokenHandler(
    IActionTokenRepository repository,
    IOptions<ActionTokensConfiguration> options,
    TimeProvider timeProvider) : IQueryHandler<IssueActionToken, IssuedActionToken?>
{
    public async Task<IssuedActionToken?> HandleAsync(IssueActionToken query, CancellationToken cancellationToken)
    {
        if (!Enum.IsDefined(query.Purpose)) throw new InvalidActionTokenRequestException("Unknown token purpose");
        if (query.SubjectId == Guid.Empty) throw new InvalidActionTokenRequestException("Subject is required");
        if (query.MaxUses is < 1) throw new InvalidActionTokenRequestException("A token must allow at least one use");

        var settings = options.Value.For(query.Purpose);
        var lifetime = query.Lifetime ?? settings.Lifetime;
        if (lifetime <= TimeSpan.Zero || lifetime > settings.MaxLifetime)
        {
            throw new InvalidActionTokenRequestException($"Lifetime must be between 0 and {settings.MaxLifetime}");
        }

        var now = timeProvider.GetUtcNow().UtcDateTime;
        var lastIssuedAt = await repository.GetLastIssuedAtAsync(query.Purpose, query.SubjectId, query.RequestId, cancellationToken);
        if (lastIssuedAt is { } last && now - last < settings.Cooldown)
        {
            return null;
        }

        if (query.RevokePrevious)
        {
            await repository.RevokeAsync(query.Purpose, query.SubjectId, now, cancellationToken);
        }

        var token = TokenSecret.Generate();
        var entity = new ActionToken(
            query.Purpose, query.SubjectId, TokenSecret.Hash(token), now, lifetime, query.MaxUses, query.RequestId);
        await repository.AddAsync(entity, cancellationToken);

        return new IssuedActionToken(token, entity.ExpiresAt, lifetime);
    }
}
