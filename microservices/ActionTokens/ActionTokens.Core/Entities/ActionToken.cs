using ActionTokens.Contracts;

namespace ActionTokens.Core.Entities;

/// <summary>
/// A token that lets a subject (usually a user) perform one action, e.g. confirm an e-mail address.
/// Only the SHA-256 hash of the token is stored, so a leaked database does not leak working links.
/// </summary>
public sealed class ActionToken
{
    private ActionToken()
    {
    }

    public ActionToken(
        ActionTokenPurpose purpose, Guid subjectId, string tokenHash, DateTime now, TimeSpan lifetime, int? maxUses,
        Guid? requestId = null)
    {
        if (lifetime <= TimeSpan.Zero) throw new ArgumentOutOfRangeException(nameof(lifetime), "Lifetime must be positive.");
        if (maxUses is < 1) throw new ArgumentOutOfRangeException(nameof(maxUses), "A token must allow at least one use.");

        Id = Guid.CreateVersion7();
        Purpose = purpose;
        SubjectId = subjectId;
        TokenHash = tokenHash;
        CreatedAt = now;
        ExpiresAt = now.Add(lifetime);
        MaxUses = maxUses;
        RequestId = requestId;
    }

    public Guid Id { get; private set; }
    public ActionTokenPurpose Purpose { get; private set; }
    public Guid SubjectId { get; private set; }
    public string TokenHash { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }
    public DateTime ExpiresAt { get; private set; }

    /// <summary>Null: any number of uses until the token expires.</summary>
    public int? MaxUses { get; private set; }

    /// <summary>The caller's operation that asked for the token; a retry of the same operation skips the cooldown.</summary>
    public Guid? RequestId { get; private set; }

    public int UseCount { get; private set; }
    public DateTime? RevokedAt { get; private set; }

    public bool IsUsable(DateTime now) =>
        RevokedAt is null && ExpiresAt > now && (MaxUses is null || UseCount < MaxUses);
}
