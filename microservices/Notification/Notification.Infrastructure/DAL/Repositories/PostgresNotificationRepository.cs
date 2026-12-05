using Microsoft.EntityFrameworkCore;
using Notification.Core.DTO;
using Notification.Core.Entities;
using Notification.Core.Enums;
using Notification.Core.Repositories;
using Notification.Infrastructure.DAL.Context;

namespace Notification.Infrastructure.DAL.Repositories;

internal sealed class PostgresNotificationRepository(NotificationDbContext dbContext) : INotificationRepository
{
    public async Task<IReadOnlyList<NotificationView>> GetPublicAsync(int take, DateTime now, CancellationToken cancellationToken) =>
        await dbContext.Notifications
            .AsNoTracking()
            .Where(n => n.Audience == NotificationAudience.Public && (n.ExpiresAt == null || n.ExpiresAt > now))
            .OrderByDescending(n => n.CreatedAt)
            .Take(take)
            .Select(n => new NotificationView(n.Id, n.Type, n.Audience, n.Title, n.Text, n.Link, n.CreatedAt, false,
                n.SenderId, n.SenderName, n.SenderInitials))
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<NotificationView>> GetForUserAsync(Guid userId, NotificationFilter filter,
        DateTime? createdBefore, int take, DateTime now, CancellationToken cancellationToken)
    {
        var query = Filter(Visible(userId, now), filter);
        if (createdBefore is { } before)
        {
            query = query.Where(n => n.CreatedAt < before);
        }

        return await query
            .OrderByDescending(n => n.CreatedAt)
            .Take(take)
            .Select(n => new NotificationView(n.Id, n.Type, n.Audience, n.Title, n.Text, n.Link, n.CreatedAt,
                n.States.Any(s => s.UserId == userId && s.ReadAt != null),
                n.SenderId, n.SenderName, n.SenderInitials))
            .ToListAsync(cancellationToken);
    }

    public Task<int> CountUnreadAsync(Guid userId, DateTime now, CancellationToken cancellationToken) =>
        Unread(Visible(userId, now), userId).CountAsync(cancellationToken);

    public Task<bool> IsVisibleAsync(Guid userId, Guid notificationId, DateTime now, CancellationToken cancellationToken) =>
        Visible(userId, now).AnyAsync(n => n.Id == notificationId, cancellationToken);

    public Task<bool> ExistsAsync(Guid notificationId, CancellationToken cancellationToken) =>
        dbContext.Notifications.AnyAsync(n => n.Id == notificationId, cancellationToken);

    public async Task<IReadOnlyList<Guid>> GetVisibleIdsAsync(Guid userId, NotificationFilter filter, bool unreadOnly,
        DateTime now, CancellationToken cancellationToken)
    {
        var query = Filter(Visible(userId, now), filter);
        if (unreadOnly)
        {
            query = Unread(query, userId);
        }

        return await query.OrderByDescending(n => n.CreatedAt).Select(n => n.Id).ToListAsync(cancellationToken);
    }

    public async Task MarkReadAsync(Guid userId, IReadOnlyCollection<Guid> notificationIds, DateTime at,
        CancellationToken cancellationToken)
    {
        if (notificationIds.Count == 0)
        {
            return;
        }

        // Upsert: a public notification has no state row until the user touches it. Concurrent clicks
        // from two tabs meet in ON CONFLICT instead of failing on the primary key.
        var ids = notificationIds.ToArray();
        await dbContext.Database.ExecuteSqlAsync($"""
            INSERT INTO "NotificationStates" ("UserId", "NotificationId", "ReadAt", "DeletedAt")
            SELECT {userId}, id, {at}, NULL FROM unnest({ids}) AS id
            ON CONFLICT ("UserId", "NotificationId")
            DO UPDATE SET "ReadAt" = COALESCE("NotificationStates"."ReadAt", EXCLUDED."ReadAt")
            """, cancellationToken);
    }

    public async Task MarkDeletedAsync(Guid userId, IReadOnlyCollection<Guid> notificationIds, DateTime at,
        CancellationToken cancellationToken)
    {
        if (notificationIds.Count == 0)
        {
            return;
        }

        var ids = notificationIds.ToArray();
        await dbContext.Database.ExecuteSqlAsync($"""
            INSERT INTO "NotificationStates" ("UserId", "NotificationId", "ReadAt", "DeletedAt")
            SELECT {userId}, id, NULL, {at} FROM unnest({ids}) AS id
            ON CONFLICT ("UserId", "NotificationId")
            DO UPDATE SET "DeletedAt" = COALESCE("NotificationStates"."DeletedAt", EXCLUDED."DeletedAt")
            """, cancellationToken);
    }

    public async Task<IReadOnlyList<Guid>> RestoreAsync(Guid userId, IReadOnlyCollection<Guid> notificationIds,
        CancellationToken cancellationToken)
    {
        if (notificationIds.Count == 0)
        {
            return [];
        }

        var deleted = dbContext.NotificationStates
            .Where(s => s.UserId == userId && notificationIds.Contains(s.NotificationId) && s.DeletedAt != null);

        var ids = await deleted.Select(s => s.NotificationId).ToListAsync(cancellationToken);
        if (ids.Count > 0)
        {
            await dbContext.NotificationStates
                .Where(s => s.UserId == userId && ids.Contains(s.NotificationId))
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.DeletedAt, (DateTime?)null), cancellationToken);
        }

        return ids;
    }

    public async Task<IReadOnlyList<DateTime>> GetMessageTimesSinceAsync(Guid senderId, DateTime since,
        CancellationToken cancellationToken) =>
        await dbContext.Notifications
            .AsNoTracking()
            .Where(n => n.SenderId == senderId && n.Type == NotificationType.User && n.CreatedAt >= since)
            .OrderBy(n => n.CreatedAt)
            .Select(n => n.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<bool> TryClaimEmailSlotAsync(Guid userId, DateTime now, TimeSpan interval,
        CancellationToken cancellationToken)
    {
        // Insert or move LastSentAt forward only when the previous e-mail is older than the interval;
        // 0 affected rows = throttled. Atomic, so two notifications at once cannot both send an e-mail.
        var threshold = now - interval;
        var affected = await dbContext.Database.ExecuteSqlAsync($"""
            INSERT INTO "NotificationEmailThrottles" ("UserId", "LastSentAt") VALUES ({userId}, {now})
            ON CONFLICT ("UserId") DO UPDATE SET "LastSentAt" = EXCLUDED."LastSentAt"
            WHERE "NotificationEmailThrottles"."LastSentAt" <= {threshold}
            """, cancellationToken);
        return affected > 0;
    }

    public void Add(NotificationItem notification) => dbContext.Notifications.Add(notification);

    public Task SaveChangesAsync(CancellationToken cancellationToken) => dbContext.SaveChangesAsync(cancellationToken);

    public async Task<int> PurgeAsync(DateTime now, DateTime deletedBefore, CancellationToken cancellationToken)
    {
        // States go with their notification (ON DELETE CASCADE).
        var expired = await dbContext.Notifications
            .Where(n => n.ExpiresAt != null && n.ExpiresAt <= now)
            .ExecuteDeleteAsync(cancellationToken);

        // A public notification stays: its "deleted" states keep it hidden for the users who removed it.
        var deleted = await dbContext.Notifications
            .Where(n => n.Audience == NotificationAudience.User
                        && n.States.Any(s => s.UserId == n.RecipientId && s.DeletedAt != null && s.DeletedAt < deletedBefore))
            .ExecuteDeleteAsync(cancellationToken);

        return expired + deleted;
    }

    private IQueryable<NotificationItem> Visible(Guid userId, DateTime now) =>
        dbContext.Notifications
            .AsNoTracking()
            .Where(n => (n.Audience == NotificationAudience.Public || n.RecipientId == userId)
                        && (n.ExpiresAt == null || n.ExpiresAt > now)
                        && !n.States.Any(s => s.UserId == userId && s.DeletedAt != null));

    private static IQueryable<NotificationItem> Unread(IQueryable<NotificationItem> query, Guid userId) =>
        query.Where(n => !n.States.Any(s => s.UserId == userId && s.ReadAt != null));

    private static IQueryable<NotificationItem> Filter(IQueryable<NotificationItem> query, NotificationFilter filter) =>
        filter switch
        {
            NotificationFilter.Updates => query.Where(n => n.Type == NotificationType.Update),
            NotificationFilter.Messages => query.Where(n => n.Type != NotificationType.Update),
            _ => query
        };
}
