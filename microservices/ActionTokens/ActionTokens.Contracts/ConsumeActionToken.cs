using Shared.Core.Abstractions;

namespace ActionTokens.Contracts;

/// <summary>Uses a token once. Fails when it is unknown, of another purpose, expired, revoked or used up.</summary>
public sealed record ConsumeActionToken(ActionTokenPurpose Purpose, string Token) : IQuery<ConsumedActionToken>;

public sealed record ConsumedActionToken(Guid SubjectId);
