namespace Identity.Core.DTO;

/// <param name="Theme"><c>light</c>, <c>dark</c> or <c>system</c>.</param>
/// <param name="Language"><c>pl</c> or <c>en</c>.</param>
/// <param name="EmailNotifications">Whether the user wants e-mails about new notifications.</param>
public sealed record PreferencesDto(string Theme, string Language, bool EmailNotifications);
