using Notification.Application.Events;
using Notification.Application.Services;
using Notification.Core.DTO;
using Notification.Core.Enums;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Commands;

/// <summary>"Usuń wszystkie" (within the selected tab); returns the ids for "Cofnij".</summary>
public sealed record DeleteAllNotifications(Guid UserId, NotificationFilter Filter) : IQuery<DeletedIdsDto>;

public sealed class DeleteAllNotificationsHandler(
    INotificationRepository repository,
    StateChangeNotifier stateChangeNotifier,
    TimeProvider timeProvider) : IQueryHandler<DeleteAllNotifications, DeletedIdsDto>
{
    public async Task<DeletedIdsDto> HandleAsync(DeleteAllNotifications command, CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var ids = await repository.GetVisibleIdsAsync(command.UserId, command.Filter, unreadOnly: false, now, cancellationToken);
        if (ids.Count == 0)
        {
            return new DeletedIdsDto([]);
        }

        await repository.MarkDeletedAsync(command.UserId, ids, now, cancellationToken);
        await stateChangeNotifier.NotifyAsync(command.UserId, NotificationStateActions.Deleted, ids, cancellationToken);
        return new DeletedIdsDto(ids);
    }
}
