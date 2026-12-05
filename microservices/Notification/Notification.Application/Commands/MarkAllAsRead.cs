using Notification.Application.Events;
using Notification.Application.Services;
using Notification.Core.Enums;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Commands;

/// <summary>"Oznacz wszystkie jako przeczytane" (within the selected tab).</summary>
public sealed record MarkAllAsRead(Guid UserId, NotificationFilter Filter) : ICommand;

public sealed class MarkAllAsReadHandler(
    INotificationRepository repository,
    StateChangeNotifier stateChangeNotifier,
    TimeProvider timeProvider) : ICommandHandler<MarkAllAsRead>
{
    public async Task HandleAsync(MarkAllAsRead command, CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var ids = await repository.GetVisibleIdsAsync(command.UserId, command.Filter, unreadOnly: true, now, cancellationToken);
        if (ids.Count == 0)
        {
            return;
        }

        await repository.MarkReadAsync(command.UserId, ids, now, cancellationToken);
        await stateChangeNotifier.NotifyAsync(command.UserId, NotificationStateActions.ReadAll, ids, cancellationToken);
    }
}
