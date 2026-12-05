using MassTransit;
using Microsoft.AspNetCore.SignalR;
using Notification.Application.Events;
using Notification.Application.Mapping;
using Notification.Infrastructure.Realtime;
using Shared.Core.Localization;

namespace Notification.Infrastructure.Messaging.Consumers;

/// <summary>
/// Runs in every instance (own temporary queue each), so a notification saved by any instance reaches
/// the SignalR connections of all instances. The notification is mapped once per language and sent
/// to that language's group.
/// </summary>
internal sealed class RealtimeNotificationConsumer(IHubContext<NotificationHub> hubContext)
    : IConsumer<NotificationPublished>, IConsumer<NotificationStateChanged>
{
    public async Task Consume(ConsumeContext<NotificationPublished> context)
    {
        var message = context.Message;
        foreach (var language in SupportedLanguages.All)
        {
            Core.DTO.NotificationDto dto;
            using (LanguageScope.Use(language))
            {
                dto = message.Notification.ToDto();
            }

            var group = message.RecipientId is { } recipientId
                ? NotificationHub.UserGroup(recipientId, language)
                : NotificationHub.PublicGroup(language);
            await hubContext.Clients.Group(group)
                .SendAsync(NotificationClientMethods.NotificationCreated, dto, context.CancellationToken);
        }
    }

    public Task Consume(ConsumeContext<NotificationStateChanged> context)
    {
        // The change has no text: the same payload goes to the user's connections in every language.
        var groups = SupportedLanguages.All.Select(l => NotificationHub.UserGroup(context.Message.UserId, l)).ToList();
        return hubContext.Clients.Groups(groups)
            .SendAsync(NotificationClientMethods.NotificationStateChanged, context.Message.Change, context.CancellationToken);
    }
}
