using Microsoft.Extensions.Options;
using Notification.Application.Abstractions;
using Notification.Application.Events;
using Notification.Application.Mapping;
using Notification.Application.Services;
using Notification.Core.Configuration;
using Notification.Core.DTO;
using Notification.Core.Entities;
using Notification.Core.Exceptions;
using Notification.Core.Repositories;
using Shared.Core.Abstractions;

namespace Notification.Application.Commands;

/// <summary>Message from the signed-in user to another user (type <c>user</c>).</summary>
public sealed record SendMessage(Guid SenderId, Guid RecipientId, string Text) : IQuery<NotificationDto>;

public sealed class SendMessageHandler(
    INotificationRepository repository,
    IIntegrationEventPublisher publisher,
    IUserDirectory userDirectory,
    NotificationEmailService emailService,
    IOptions<NotificationConfiguration> options,
    TimeProvider timeProvider) : IQueryHandler<SendMessage, NotificationDto>
{
    private static readonly TimeSpan RateWindow = TimeSpan.FromHours(1);

    public async Task<NotificationDto> HandleAsync(SendMessage command, CancellationToken cancellationToken)
    {
        if (command.SenderId == command.RecipientId)
        {
            throw new CannotMessageYourselfException();
        }

        var now = timeProvider.GetUtcNow().UtcDateTime;
        await EnsureWithinLimitAsync(command.SenderId, now, cancellationToken);

        var sender = await userDirectory.FindAsync(command.SenderId, cancellationToken)
                     ?? throw new RecipientNotFoundException(command.SenderId);
        var recipient = await userDirectory.FindAsync(command.RecipientId, cancellationToken)
                        ?? throw new RecipientNotFoundException(command.RecipientId);

        var link = string.IsNullOrWhiteSpace(options.Value.MessagesPath) ? null : options.Value.MessagesPath;
        var notification = NotificationItem.CreateMessage(recipient.Id, sender.Id, sender.Name, sender.Surname,
            command.Text, link, now);
        var dto = notification.ToDto();

        repository.Add(notification);
        await publisher.PublishAsync(new NotificationPublished(notification.ToView(), recipient.Id), cancellationToken);
        await repository.SaveChangesAsync(cancellationToken);

        await emailService.TrySendAsync(recipient, notification.ToView(), message: notification.Text, cancellationToken);
        return dto;
    }

    private async Task EnsureWithinLimitAsync(Guid senderId, DateTime now, CancellationToken cancellationToken)
    {
        var limit = options.Value.MessagesPerHour;
        var sent = await repository.GetMessageTimesSinceAsync(senderId, now - RateWindow, cancellationToken);
        if (sent.Count < limit)
        {
            return;
        }

        // The sender may write again when enough of the messages leave the one-hour window.
        var freesUpAt = NotificationMapping.AsUtc(sent[sent.Count - limit]) + RateWindow;
        var retryAfter = freesUpAt - now;
        throw new TooManyMessagesException(retryAfter > TimeSpan.Zero ? retryAfter : TimeSpan.FromSeconds(1));
    }
}
