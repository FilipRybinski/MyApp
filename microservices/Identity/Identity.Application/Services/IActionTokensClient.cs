using ActionTokens.Contracts;

namespace Identity.Application.Services;

/// <summary>The ActionTokens service, seen from Identity.</summary>
public interface IActionTokensClient
{
    /// <summary>
    /// A new single-use token for the user that revokes the earlier ones; null when one was issued too recently (cooldown).
    /// A retry with the same <paramref name="requestId"/> is not stopped by the cooldown.
    /// </summary>
    Task<IssuedActionToken?> IssueAsync(ActionTokenPurpose purpose, Guid userId, Guid requestId, CancellationToken cancellationToken);

    /// <summary>
    /// A new token that works any number of times until it expires and leaves earlier tokens valid
    /// (e.g. unsubscribe links: every e-mail has its own and all of them keep working). Null on cooldown.
    /// </summary>
    Task<IssuedActionToken?> IssueReusableAsync(ActionTokenPurpose purpose, Guid userId, CancellationToken cancellationToken);

    /// <summary>The user of a usable token, without using it; null when the token cannot be used.</summary>
    Task<Guid?> CheckAsync(ActionTokenPurpose purpose, string token, CancellationToken cancellationToken);

    /// <summary>Uses the token; returns its user, or null when the token cannot be used.</summary>
    Task<Guid?> ConsumeAsync(ActionTokenPurpose purpose, string token, CancellationToken cancellationToken);

    Task RevokeAsync(ActionTokenPurpose purpose, Guid userId, CancellationToken cancellationToken);
}
