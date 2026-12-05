using Notification.Application.Events;
using Notification.Application.Services;
using Notification.Core.Exceptions;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Commands;

/// <summary>Clicking a notification marks it as read (idempotent).</summary>
public sealed record MarkAsRead(Guid UserId, Guid NotificationId) : ICommand;

public sealed class MarkAsReadHandler(
    INotificationRepository repository,
    StateChangeNotifier stateChangeNotifier,
    TimeProvider timeProvider) : ICommandHandler<MarkAsRead>
{
    public async Task HandleAsync(MarkAsRead command, CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        if (!await repository.IsVisibleAsync(command.UserId, command.NotificationId, now, cancellationToken))
        {
            throw new NotificationNotFoundException(command.NotificationId);
        }

        await repository.MarkReadAsync(command.UserId, [command.NotificationId], now, cancellationToken);
        await stateChangeNotifier.NotifyAsync(command.UserId, NotificationStateActions.Read, [command.NotificationId],
            cancellationToken);
    }
}
