using FluentValidation;
using MassTransit;
using Notification.Application.Commands;
using Notification.Contracts;
using Notification.Core.DTO;
using Notification.Core.Enums;
using Shared.Core.Abstractions;

namespace Notification.Infrastructure.Messaging.Consumers;

internal sealed class PublishAnnouncementConsumer(
    IValidator<PublishAnnouncement> validator,
    IQueryHandler<CreateAnnouncement, NotificationDto?> handler) : IConsumer<PublishAnnouncement>
{
    public async Task Consume(ConsumeContext<PublishAnnouncement> context)
    {
        var message = context.Message;
        await validator.ValidateAndThrowAsync(message, context.CancellationToken);

        var type = message.Type == AnnouncementType.Update ? NotificationType.Update : NotificationType.Admin;
        await handler.HandleAsync(
            new CreateAnnouncement(type, message.Title, message.Text, message.Link, message.ExpiresAt, CreatedBy: null, message.Id),
            context.CancellationToken);
    }
}
