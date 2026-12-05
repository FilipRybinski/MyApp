namespace Notification.Core.Enums;

public enum NotificationType
{
    /// <summary>Application update; always public.</summary>
    Update = 0,

    /// <summary>From the administrator: a public announcement or a personal message.</summary>
    Admin = 1,

    /// <summary>Message from another user; always personal.</summary>
    User = 2
}
