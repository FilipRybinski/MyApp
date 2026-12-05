using Microsoft.Extensions.Options;
using Notification.Application.Mapping;
using Notification.Core.Configuration;
using Notification.Core.DTO;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Queries;

/// <summary>Newest public notifications, for guests (read state is kept by the browser).</summary>
public sealed record GetPublicNotifications : IQuery<IReadOnlyList<NotificationDto>>;

public sealed class GetPublicNotificationsHandler(
    INotificationRepository repository,
    IOptions<NotificationConfiguration> options,
    TimeProvider timeProvider) : IQueryHandler<GetPublicNotifications, IReadOnlyList<NotificationDto>>
{
    public async Task<IReadOnlyList<NotificationDto>> HandleAsync(GetPublicNotifications query, CancellationToken cancellationToken)
    {
        var items = await repository.GetPublicAsync(options.Value.PublicFeedSize, timeProvider.GetUtcNow().UtcDateTime, cancellationToken);
        return items.Select(i => i.ToDto()).ToList();
    }
}
