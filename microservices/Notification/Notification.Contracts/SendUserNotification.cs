namespace Notification.Contracts;

/// <summary>
/// RabbitMQ command: send a personal system notification (type <c>admin</c>) to one user,
/// e.g. "Your password was changed" from Identity.
/// </summary>
/// <param name="Id">Id of the notification; a message with an id that already exists is ignored.</param>
/// <param name="RecipientId">Identity user id.</param>
/// <param name="Title">At most 120 characters.</param>
/// <param name="Text">At most 1000 characters, plain text.</param>
/// <param name="Link">Optional app path (<c>/app/...</c>) or https URL.</param>
/// <param name="SendEmail">Also send an e-mail when the user allows notification e-mails (throttled).</param>
public sealed record SendUserNotification(
    Guid Id,
    Guid RecipientId,
    string Title,
    string Text,
    string? Link = null,
    bool SendEmail = false);
