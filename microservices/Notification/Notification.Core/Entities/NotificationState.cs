namespace Notification.Core.Entities;

/// <summary>
/// What one user did with one notification. A missing row means unread and not deleted.
/// Primary key (UserId, NotificationId).
/// </summary>
public sealed class NotificationState
{
    private NotificationState()
    {
    }

    public Guid UserId { get; private set; }
    public Guid NotificationId { get; private set; }
    public DateTime? ReadAt { get; private set; }

    /// <summary>Soft delete, so "Cofnij" can bring the notification back.</summary>
    public DateTime? DeletedAt { get; private set; }

    public NotificationItem Notification { get; private set; } = null!;
}
