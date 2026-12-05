namespace Notification.Contracts;

/// <summary>
/// RabbitMQ command: publish a notification that everybody sees, guests included
/// (e.g. sent by a deploy pipeline or another service after a release).
/// </summary>
/// <param name="Id">Id of the notification; a message with an id that already exists is ignored.</param>
/// <param name="Title">At most 120 characters.</param>
/// <param name="Text">At most 1000 characters, plain text.</param>
/// <param name="Link">Optional app path (<c>/app/...</c>) or https URL.</param>
/// <param name="ExpiresAt">Optional UTC time after which the notification disappears.</param>
public sealed record PublishAnnouncement(
    Guid Id,
    AnnouncementType Type,
    string Title,
    string Text,
    string? Link = null,
    DateTime? ExpiresAt = null);
