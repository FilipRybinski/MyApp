namespace Notification.Core.Enums;

public enum NotificationAudience
{
    /// <summary>Everybody, guests included.</summary>
    Public = 0,

    /// <summary>One signed-in user (<c>RecipientId</c>).</summary>
    User = 1
}
