namespace Notification.Core.DTO;

/// <summary>
/// Item of the notification list, as the frontend receives it (HTTP and SignalR).
/// <c>type</c>: update | admin | user, <c>audience</c>: public | user, <c>label</c>: text shown above the title.
/// </summary>
public sealed record NotificationDto(
    Guid Id,
    string Type,
    string Audience,
    string Label,
    string Title,
    string Text,
    DateTime CreatedAt,
    bool Read,
    NotificationSenderDto? Sender,
    string? Link);

/// <summary>Author of a user-to-user message ("Anna K.", "AK").</summary>
public sealed record NotificationSenderDto(Guid Id, string Name, string Initials);
