using System.Reflection;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Notification.Application.Requests;
using Notification.Application.Services;
using Notification.Application.Validators;
using Notification.Contracts;
using Shared.Application;
using Shared.Application.CQRS;

namespace Notification.Application;

public static class Extensions
{
    public static IServiceCollection AddNotificationApplication(this IServiceCollection services)
    {
        services.AddCQRS(Assembly.GetExecutingAssembly());
        services.TryAddSingleton(TimeProvider.System);
        services.AddScoped<StateChangeNotifier>();
        services.AddScoped<NotificationEmailService>();

        // Requests are validated by the shared validation filter (Shared.Infrastructure).
        services.AddScopedValidator<CreateAnnouncementRequest, CreateAnnouncementRequestValidator>();
        services.AddScopedValidator<SendDirectNotificationRequest, SendDirectNotificationRequestValidator>();
        services.AddScopedValidator<SendMessageRequest, SendMessageRequestValidator>();
        services.AddScopedValidator<RestoreNotificationsRequest, RestoreNotificationsRequestValidator>();
        services.AddScopedValidator<PublishAnnouncement, PublishAnnouncementValidator>();
        services.AddScopedValidator<SendUserNotification, SendUserNotificationValidator>();
        return services;
    }
}
