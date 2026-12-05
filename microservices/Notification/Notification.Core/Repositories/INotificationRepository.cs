using Notification.Core.DTO;
using Notification.Core.Entities;
using Notification.Core.Enums;

namespace Notification.Core.Repositories;

/// <summary>
/// Visible to a user = public or addressed to the user, not expired, not deleted by the user.
/// State changes (read, delete, restore) are written at once; <see cref="Add"/> waits for <see cref="SaveChangesAsync"/>,
/// which also stores the outgoing RabbitMQ messages (outbox) in the same transaction.
/// </summary>
public interface INotificationRepository
{
    Task<IReadOnlyList<NotificationView>> GetPublicAsync(int take, DateTime now, CancellationToken cancellationToken);

    /// <summary>Newest first; <paramref name="createdBefore"/> is the cursor of the previous page.</summary>
    Task<IReadOnlyList<NotificationView>> GetForUserAsync(Guid userId, NotificationFilter filter,
        DateTime? createdBefore, int take, DateTime now, CancellationToken cancellationToken);

    Task<int> CountUnreadAsync(Guid userId, DateTime now, CancellationToken cancellationToken);

    Task<bool> IsVisibleAsync(Guid userId, Guid notificationId, DateTime now, CancellationToken cancellationToken);

    Task<bool> ExistsAsync(Guid notificationId, CancellationToken cancellationToken);

    Task<IReadOnlyList<Guid>> GetVisibleIdsAsync(Guid userId, NotificationFilter filter, bool unreadOnly,
        DateTime now, CancellationToken cancellationToken);

    /// <summary>Idempotent: an earlier read time is kept.</summary>
    Task MarkReadAsync(Guid userId, IReadOnlyCollection<Guid> notificationIds, DateTime at, CancellationToken cancellationToken);

    Task MarkDeletedAsync(Guid userId, IReadOnlyCollection<Guid> notificationIds, DateTime at, CancellationToken cancellationToken);

    /// <summary>Undeletes the given notifications; returns the ids that were deleted and are visible again.</summary>
    Task<IReadOnlyList<Guid>> RestoreAsync(Guid userId, IReadOnlyCollection<Guid> notificationIds, CancellationToken cancellationToken);

    /// <summary>User-to-user messages the sender created since <paramref name="since"/>, oldest first (creation times).</summary>
    Task<IReadOnlyList<DateTime>> GetMessageTimesSinceAsync(Guid senderId, DateTime since, CancellationToken cancellationToken);

    /// <summary>
    /// Atomically claims the right to e-mail the user: true when no e-mail went out in the last <paramref name="interval"/>.
    /// </summary>
    Task<bool> TryClaimEmailSlotAsync(Guid userId, DateTime now, TimeSpan interval, CancellationToken cancellationToken);

    void Add(NotificationItem notification);

    Task SaveChangesAsync(CancellationToken cancellationToken);

    /// <summary>Removes expired notifications and personal ones the recipient deleted before <paramref name="deletedBefore"/>.</summary>
    Task<int> PurgeAsync(DateTime now, DateTime deletedBefore, CancellationToken cancellationToken);
}
