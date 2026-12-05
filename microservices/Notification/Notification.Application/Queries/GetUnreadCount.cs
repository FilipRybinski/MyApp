using Notification.Core.DTO;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Queries;

public sealed record GetUnreadCount(Guid UserId) : IQuery<UnreadCountDto>;

public sealed class GetUnreadCountHandler(INotificationRepository repository, TimeProvider timeProvider)
    : IQueryHandler<GetUnreadCount, UnreadCountDto>
{
    public async Task<UnreadCountDto> HandleAsync(GetUnreadCount query, CancellationToken cancellationToken) =>
        new(await repository.CountUnreadAsync(query.UserId, timeProvider.GetUtcNow().UtcDateTime, cancellationToken));
}
