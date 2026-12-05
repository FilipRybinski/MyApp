using Notification.Application.Events;
using Notification.Application.Services;
using Notification.Core.Exceptions;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Commands;

/// <summary>Trash icon: hides one notification for the user (soft delete, can be restored).</summary>
public sealed record DeleteNotification(Guid UserId, Guid NotificationId) : ICommand;

public sealed class DeleteNotificationHandler(
    INotificationRepository repository,
    StateChangeNotifier stateChangeNotifier,
    TimeProvider timeProvider) : ICommandHandler<DeleteNotification>
{
    public async Task HandleAsync(DeleteNotification command, CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        if (!await repository.IsVisibleAsync(command.UserId, command.NotificationId, now, cancellationToken))
        {
            throw new NotificationNotFoundException(command.NotificationId);
        }

        await repository.MarkDeletedAsync(command.UserId, [command.NotificationId], now, cancellationToken);
        await stateChangeNotifier.NotifyAsync(command.UserId, NotificationStateActions.Deleted, [command.NotificationId],
            cancellationToken);
    }
}
