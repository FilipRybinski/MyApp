namespace Notification.Core.Entities;

/// <summary>When the last notification e-mail went to a user; limits e-mails to one per interval.</summary>
public sealed class NotificationEmailThrottle
{
    private NotificationEmailThrottle()
    {
    }

    public Guid UserId { get; private set; }
    public DateTime LastSentAt { get; private set; }
}
