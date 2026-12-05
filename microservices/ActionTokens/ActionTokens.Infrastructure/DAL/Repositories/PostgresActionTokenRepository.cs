using ActionTokens.Contracts;
using ActionTokens.Core.Entities;
using ActionTokens.Core.Repositories;
using ActionTokens.Infrastructure.DAL.Context;
using Microsoft.EntityFrameworkCore;

namespace ActionTokens.Infrastructure.DAL.Repositories;

internal sealed class PostgresActionTokenRepository(ActionTokensDbContext dbContext) : IActionTokenRepository
{
    public async Task AddAsync(ActionToken token, CancellationToken cancellationToken)
    {
        dbContext.ActionTokens.Add(token);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public Task<DateTime?> GetLastIssuedAtAsync(
        ActionTokenPurpose purpose, Guid subjectId, Guid? excludingRequestId, CancellationToken cancellationToken) =>
        dbContext.ActionTokens
            .Where(t => t.SubjectId == subjectId && t.Purpose == purpose)
            .Where(t => excludingRequestId == null || t.RequestId == null || t.RequestId != excludingRequestId)
            .MaxAsync(t => (DateTime?)t.CreatedAt, cancellationToken);

    public async Task<(Guid SubjectId, DateTime ExpiresAt)?> FindUsableAsync(
        ActionTokenPurpose purpose, string tokenHash, DateTime now, CancellationToken cancellationToken)
    {
        var token = await dbContext.ActionTokens
            .AsNoTracking()
            .Where(t => t.TokenHash == tokenHash
                        && t.Purpose == purpose
                        && t.RevokedAt == null
                        && t.ExpiresAt > now
                        && (t.MaxUses == null || t.UseCount < t.MaxUses))
            .Select(t => new { t.SubjectId, t.ExpiresAt })
            .SingleOrDefaultAsync(cancellationToken);

        return token is null ? null : (token.SubjectId, token.ExpiresAt);
    }

    public Task RevokeAsync(ActionTokenPurpose purpose, Guid subjectId, DateTime now, CancellationToken cancellationToken) =>
        dbContext.ActionTokens
            .Where(t => t.SubjectId == subjectId && t.Purpose == purpose && t.RevokedAt == null && t.ExpiresAt > now)
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.RevokedAt, now), cancellationToken);

    public async Task<Guid?> TryConsumeAsync(ActionTokenPurpose purpose, string tokenHash, DateTime now, CancellationToken cancellationToken)
    {
        // One UPDATE with all conditions in WHERE: the row lock makes concurrent uses of a one-time token
        // serialize, and the second one no longer matches "UseCount < MaxUses".
        var updated = await dbContext.ActionTokens
            .Where(t => t.TokenHash == tokenHash
                        && t.Purpose == purpose
                        && t.RevokedAt == null
                        && t.ExpiresAt > now
                        && (t.MaxUses == null || t.UseCount < t.MaxUses))
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.UseCount, t => t.UseCount + 1), cancellationToken);

        if (updated == 0)
        {
            return null;
        }

        return await dbContext.ActionTokens
            .Where(t => t.TokenHash == tokenHash)
            .Select(t => (Guid?)t.SubjectId)
            .SingleAsync(cancellationToken);
    }

    public Task<int> DeleteExpiredAsync(DateTime expiredBefore, CancellationToken cancellationToken) =>
        dbContext.ActionTokens.Where(t => t.ExpiresAt < expiredBefore).ExecuteDeleteAsync(cancellationToken);
}
