using FluentValidation;
using MassTransit;
using Microsoft.Extensions.Logging;
using Notification.Application.Commands;
using Notification.Contracts;
using Notification.Core.DTO;
using Notification.Core.Exceptions;
using Shared.Core.Abstractions;

namespace Notification.Infrastructure.Messaging.Consumers;

internal sealed class SendUserNotificationConsumer(
    IValidator<SendUserNotification> validator,
    IQueryHandler<SendDirectNotification, NotificationDto?> handler,
    ILogger<SendUserNotificationConsumer> logger) : IConsumer<SendUserNotification>
{
    public async Task Consume(ConsumeContext<SendUserNotification> context)
    {
        var message = context.Message;
        await validator.ValidateAndThrowAsync(message, context.CancellationToken);

        try
        {
            await handler.HandleAsync(
                new SendDirectNotification(message.RecipientId, message.Title, message.Text, message.Link,
                    message.SendEmail, SenderId: null, message.Id),
                context.CancellationToken);
        }
        catch (RecipientNotFoundException)
        {
            // The account was removed in the meantime; retrying will not help.
            logger.LogWarning("Notification {NotificationId} dropped: user {UserId} does not exist", message.Id,
                message.RecipientId);
        }
    }
}
