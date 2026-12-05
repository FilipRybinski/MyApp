using Microsoft.Extensions.Logging;
using Notification.Application.Abstractions;
using Notification.Application.Events;
using Notification.Application.Mapping;
using Notification.Core.DTO;
using Notification.Core.Entities;
using Notification.Core.Enums;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Commands;

/// <summary>Public notification for everybody (admin API or the <c>PublishAnnouncement</c> RabbitMQ command).</summary>
/// <param name="Id">Given by a RabbitMQ sender for idempotency; null = new id.</param>
public sealed record CreateAnnouncement(
    NotificationType Type,
    string Title,
    string Text,
    string? Link,
    DateTime? ExpiresAt,
    Guid? CreatedBy,
    Guid? Id = null) : IQuery<NotificationDto?>;

public sealed class CreateAnnouncementHandler(
    INotificationRepository repository,
    IIntegrationEventPublisher publisher,
    TimeProvider timeProvider,
    ILogger<CreateAnnouncementHandler> logger) : IQueryHandler<CreateAnnouncement, NotificationDto?>
{
    /// <returns>The notification, or null when one with the same id already exists.</returns>
    public async Task<NotificationDto?> HandleAsync(CreateAnnouncement command, CancellationToken cancellationToken)
    {
        if (command.Id is { } id && await repository.ExistsAsync(id, cancellationToken))
        {
            logger.LogInformation("Announcement {NotificationId} already exists, skipped", id);
            return null;
        }

        var notification = NotificationItem.CreateAnnouncement(command.Type, command.Title, command.Text, command.Link,
            command.ExpiresAt?.ToUniversalTime(), command.CreatedBy, timeProvider.GetUtcNow().UtcDateTime, command.Id);
        var dto = notification.ToDto();

        repository.Add(notification);
        await publisher.PublishAsync(new NotificationPublished(notification.ToView(), RecipientId: null), cancellationToken);
        await repository.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Announcement {NotificationId} ({Type}) published", notification.Id, notification.Type);
        return dto;
    }
}
