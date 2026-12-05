using ActionTokens.Contracts;
using ActionTokens.Core.Entities;

namespace ActionTokens.Core.Repositories;

public interface IActionTokenRepository
{
    Task AddAsync(ActionToken token, CancellationToken cancellationToken);

    /// <summary>
    /// When the subject last got a token for the purpose; null when never. Tokens of <paramref name="excludingRequestId"/>
    /// do not count: they come from an earlier attempt of the same operation.
    /// </summary>
    Task<DateTime?> GetLastIssuedAtAsync(
        ActionTokenPurpose purpose, Guid subjectId, Guid? excludingRequestId, CancellationToken cancellationToken);

    /// <summary>The subject and expiry of a usable token, without using it; null when it cannot be used.</summary>
    Task<(Guid SubjectId, DateTime ExpiresAt)?> FindUsableAsync(
        ActionTokenPurpose purpose, string tokenHash, DateTime now, CancellationToken cancellationToken);

    /// <summary>Revokes the subject's usable tokens for the purpose.</summary>
    Task RevokeAsync(ActionTokenPurpose purpose, Guid subjectId, DateTime now, CancellationToken cancellationToken);

    /// <summary>
    /// Uses the token once, atomically: two requests with the same one-time token never both succeed.
    /// Returns the subject, or null when the token is unknown, of another purpose, expired, revoked or used up.
    /// </summary>
    Task<Guid?> TryConsumeAsync(ActionTokenPurpose purpose, string tokenHash, DateTime now, CancellationToken cancellationToken);

    /// <summary>Deletes tokens that expired before <paramref name="expiredBefore"/>.</summary>
    Task<int> DeleteExpiredAsync(DateTime expiredBefore, CancellationToken cancellationToken);
}
