using Identity.Core.DTO;
using Shared.Core.Abstractions;

namespace Identity.Application.Commands.UpdatePreferences;

/// <summary>
/// Partial update of the signed-in user's preferences: omitted (null) values stay as they are.
/// Returns the full preferences after the change.
/// </summary>
/// <param name="Theme"><c>light</c>, <c>dark</c> or <c>system</c>.</param>
/// <param name="Language"><c>pl</c> or <c>en</c>.</param>
public sealed record UpdatePreferences(string? Theme = null, string? Language = null, bool? EmailNotifications = null)
    : IQuery<PreferencesDto>;
