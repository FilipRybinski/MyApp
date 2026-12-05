namespace Notification.Core.Enums;

/// <summary>Tabs of the notification panel.</summary>
public enum NotificationFilter
{
    /// <summary>"Wszystkie".</summary>
    All = 0,

    /// <summary>"Aktualizacje": <see cref="NotificationType.Update"/>.</summary>
    Updates = 1,

    /// <summary>"Wiadomości": <see cref="NotificationType.Admin"/> and <see cref="NotificationType.User"/>.</summary>
    Messages = 2
}
