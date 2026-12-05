using Notification.Application.Abstractions;
using Notification.Application.Events;
using Notification.Core.DTO;
using Notification.Core.Repositories;

namespace Notification.Application.Services;

/// <summary>Sends the new state and unread counter to all connections of the user (other tabs, phone).</summary>
public sealed class StateChangeNotifier(
    INotificationRepository repository,
    IIntegrationEventPublisher publisher,
    TimeProvider timeProvider)
{
    public async Task NotifyAsync(Guid userId, string action, IReadOnlyList<Guid> ids, CancellationToken cancellationToken)
    {
        if (ids.Count == 0)
        {
            return;
        }

        var unread = await repository.CountUnreadAsync(userId, timeProvider.GetUtcNow().UtcDateTime, cancellationToken);
        await publisher.PublishAsync(new NotificationStateChanged(userId, new NotificationStateChangedDto(action, ids, unread)),
            cancellationToken);
        await repository.SaveChangesAsync(cancellationToken);
    }
}
