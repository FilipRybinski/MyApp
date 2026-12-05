using Notification.Core.Resources;
using Shared.Infrastructure.Localization;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Notification.Application.Abstractions;
using Notification.Core.Configuration;
using Notification.Infrastructure.DAL;
using Notification.Infrastructure.Identity;
using Notification.Infrastructure.Messaging;
using Notification.Infrastructure.Realtime;
using Shared.Infrastructure;

namespace Notification.Infrastructure;

public static class Extensions
{
    public static IServiceCollection AddNotificationInfrastructure(this IServiceCollection services,
        IConfiguration configuration, IHostEnvironment environment)
    {
        services.Configure<NotificationConfiguration>(configuration.GetSection(nameof(NotificationConfiguration)));
        services.AddPostgres(configuration);
        services.AddMessaging(configuration);
        services.AddRealtime(environment);
        services.AddScoped<IUserDirectory, IdentityUserDirectory>();
        services.AddSharedInfrastructure(configuration);
        services.AddMessages(NotificationMessages.ResourceManager);
        return services;
    }
}
