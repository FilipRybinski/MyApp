using ActionTokens.Contracts;
using ActionTokens.Core.Entities;
using ActionTokens.Core.Repositories;

namespace MyApp.ActionTokens.Tests.Unit;

/// <summary>Same rules as the Postgres repository, on a list.</summary>
internal sealed class InMemoryActionTokenRepository : IActionTokenRepository
{
    public List<ActionToken> Tokens { get; } = [];

    public Task AddAsync(ActionToken token, CancellationToken cancellationToken)
    {
        Tokens.Add(token);
        return Task.CompletedTask;
    }

    public Task<DateTime?> GetLastIssuedAtAsync(
        ActionTokenPurpose purpose, Guid subjectId, Guid? excludingRequestId, CancellationToken cancellationToken) =>
        Task.FromResult(Tokens
            .Where(t => t.Purpose == purpose && t.SubjectId == subjectId)
            .Where(t => excludingRequestId is null || t.RequestId != excludingRequestId)
            .Max(t => (DateTime?)t.CreatedAt));

    public Task<(Guid SubjectId, DateTime ExpiresAt)?> FindUsableAsync(
        ActionTokenPurpose purpose, string tokenHash, DateTime now, CancellationToken cancellationToken) =>
        Task.FromResult(Tokens.SingleOrDefault(t => t.TokenHash == tokenHash && t.Purpose == purpose && t.IsUsable(now)) is { } token
            ? (token.SubjectId, token.ExpiresAt)
            : ((Guid, DateTime)?)null);

    public Task RevokeAsync(ActionTokenPurpose purpose, Guid subjectId, DateTime now, CancellationToken cancellationToken)
    {
        foreach (var token in Tokens.Where(t => t.Purpose == purpose && t.SubjectId == subjectId && t.RevokedAt == null && t.ExpiresAt > now))
        {
            typeof(ActionToken).GetProperty(nameof(ActionToken.RevokedAt))!.SetValue(token, now);
        }

        return Task.CompletedTask;
    }

    public Task<Guid?> TryConsumeAsync(ActionTokenPurpose purpose, string tokenHash, DateTime now, CancellationToken cancellationToken)
    {
        var token = Tokens.SingleOrDefault(t => t.TokenHash == tokenHash && t.Purpose == purpose && t.IsUsable(now));
        if (token is null) return Task.FromResult<Guid?>(null);

        typeof(ActionToken).GetProperty(nameof(ActionToken.UseCount))!.SetValue(token, token.UseCount + 1);
        return Task.FromResult<Guid?>(token.SubjectId);
    }

    public Task<int> DeleteExpiredAsync(DateTime expiredBefore, CancellationToken cancellationToken) =>
        Task.FromResult(Tokens.RemoveAll(t => t.ExpiresAt < expiredBefore));
}
