using Microsoft.Extensions.Options;
using Notification.Application.Mapping;
using Notification.Core.Configuration;
using Notification.Core.DTO;
using Notification.Core.Enums;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Queries;

/// <summary>Public and personal notifications of a user, without deleted ones, newest first.</summary>
public sealed record GetNotifications(Guid UserId, NotificationFilter Filter, string? Cursor, int? Limit)
    : IQuery<NotificationPageDto>;

public sealed class GetNotificationsHandler(
    INotificationRepository repository,
    IOptions<NotificationConfiguration> options,
    TimeProvider timeProvider) : IQueryHandler<GetNotifications, NotificationPageDto>
{
    public async Task<NotificationPageDto> HandleAsync(GetNotifications query, CancellationToken cancellationToken)
    {
        var configuration = options.Value;
        var limit = Math.Clamp(query.Limit ?? configuration.DefaultPageSize, 1, configuration.MaxPageSize);
        var before = Cursor.Decode(query.Cursor);

        // One extra row tells whether another page exists.
        var rows = await repository.GetForUserAsync(query.UserId, query.Filter, before, limit + 1,
            timeProvider.GetUtcNow().UtcDateTime, cancellationToken);

        var page = rows.Take(limit).Select(r => r.ToDto()).ToList();
        var nextCursor = rows.Count > limit ? Cursor.Encode(rows[limit - 1].CreatedAt) : null;
        return new NotificationPageDto(page, nextCursor);
    }
}
