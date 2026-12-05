using Shared.Core.Abstractions;

namespace ActionTokens.Contracts;

/// <summary>
/// Tells whose token it is without using it. Fails like <see cref="ConsumeActionToken"/> when the token cannot be used.
/// The caller changes its own data first and consumes the token inside its transaction, so a failure on either side
/// leaves both untouched.
/// </summary>
public sealed record CheckActionToken(ActionTokenPurpose Purpose, string Token) : IQuery<CheckedActionToken>;

public sealed record CheckedActionToken(Guid SubjectId, DateTime ExpiresAt);
