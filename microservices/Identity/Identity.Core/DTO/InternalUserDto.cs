namespace Identity.Core.DTO;

/// <summary>
/// User data other services may read through the internal API (e.g. Notification for the sender name
/// and the recipient check). Never contains the password hash.
/// </summary>
/// <param name="EmailNotifications">Whether the user wants e-mails about notifications (from the user's preferences).</param>
/// <param name="Language">Preferred language (<c>pl</c>/<c>en</c>), for choosing the language of e-mails.</param>
public sealed record InternalUserDto(Guid Id, string Email, string Name, string Surname, bool EmailNotifications, string Language);
