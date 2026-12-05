using Notification.Application.Events;
using Notification.Application.Services;
using Notification.Core.DTO;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Commands;

/// <summary>"Cofnij" after deleting.</summary>
public sealed record RestoreNotifications(Guid UserId, IReadOnlyList<Guid> Ids) : IQuery<RestoredIdsDto>;

public sealed class RestoreNotificationsHandler(
    INotificationRepository repository,
    StateChangeNotifier stateChangeNotifier) : IQueryHandler<RestoreNotifications, RestoredIdsDto>
{
    public async Task<RestoredIdsDto> HandleAsync(RestoreNotifications command, CancellationToken cancellationToken)
    {
        var restored = await repository.RestoreAsync(command.UserId, command.Ids.Distinct().ToList(), cancellationToken);
        await stateChangeNotifier.NotifyAsync(command.UserId, NotificationStateActions.Restored, restored, cancellationToken);
        return new RestoredIdsDto(restored);
    }
}
