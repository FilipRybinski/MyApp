using Notification.Core.Enums;

namespace Notification.Core.DTO;

/// <summary>A notification as one user sees it (with the user's read state).</summary>
public sealed record NotificationView(
    Guid Id,
    NotificationType Type,
    NotificationAudience Audience,
    string Title,
    string Text,
    string? Link,
    DateTime CreatedAt,
    bool Read,
    Guid? SenderId,
    string? SenderName,
    string? SenderInitials);
