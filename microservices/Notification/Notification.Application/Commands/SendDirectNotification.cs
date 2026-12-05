using Microsoft.Extensions.Logging;
using Notification.Application.Abstractions;
using Notification.Application.Events;
using Notification.Application.Mapping;
using Notification.Application.Services;
using Notification.Core.DTO;
using Notification.Core.Entities;
using Notification.Core.Exceptions;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Commands;

/// <summary>Personal notification of type <c>admin</c> (admin API or the <c>SendUserNotification</c> RabbitMQ command).</summary>
/// <param name="SenderId">The admin; null for system notifications from other services.</param>
/// <param name="Id">Given by a RabbitMQ sender for idempotency; null = new id.</param>
public sealed record SendDirectNotification(
    Guid RecipientId,
    string Title,
    string Text,
    string? Link,
    bool SendEmail,
    Guid? SenderId,
    Guid? Id = null) : IQuery<NotificationDto?>;

public sealed class SendDirectNotificationHandler(
    INotificationRepository repository,
    IIntegrationEventPublisher publisher,
    IUserDirectory userDirectory,
    NotificationEmailService emailService,
    TimeProvider timeProvider,
    ILogger<SendDirectNotificationHandler> logger) : IQueryHandler<SendDirectNotification, NotificationDto?>
{
    /// <returns>The notification, or null when one with the same id already exists.</returns>
    public async Task<NotificationDto?> HandleAsync(SendDirectNotification command, CancellationToken cancellationToken)
    {
        if (command.Id is { } id && await repository.ExistsAsync(id, cancellationToken))
        {
            logger.LogInformation("Notification {NotificationId} already exists, skipped", id);
            return null;
        }

        var recipient = await userDirectory.FindAsync(command.RecipientId, cancellationToken)
                        ?? throw new RecipientNotFoundException(command.RecipientId);

        var notification = NotificationItem.CreateDirect(recipient.Id, command.Title, command.Text, command.Link,
            command.SenderId, timeProvider.GetUtcNow().UtcDateTime, command.Id);
        var dto = notification.ToDto();

        repository.Add(notification);
        await publisher.PublishAsync(new NotificationPublished(notification.ToView(), recipient.Id), cancellationToken);
        await repository.SaveChangesAsync(cancellationToken);

        if (command.SendEmail)
        {
            await emailService.TrySendAsync(recipient, notification.ToView(), message: null, cancellationToken);
        }

        return dto;
    }
}
