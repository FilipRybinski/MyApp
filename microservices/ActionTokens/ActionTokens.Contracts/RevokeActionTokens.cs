using Shared.Core.Abstractions;

namespace ActionTokens.Contracts;

/// <summary>Revokes all still valid tokens of a subject for a purpose.</summary>
public sealed record RevokeActionTokens(ActionTokenPurpose Purpose, Guid SubjectId) : ICommand;
