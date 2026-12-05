using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Notification.Core.Repositories;
using Notification.Infrastructure.DAL.Cleanup;
using Notification.Infrastructure.DAL.Context;
using Notification.Infrastructure.DAL.Initializer;
using Notification.Infrastructure.DAL.Repositories;
using Shared.Infrastructure.DAL;

namespace Notification.Infrastructure.DAL;

internal static class Extensions
{
    public static IServiceCollection AddPostgres(this IServiceCollection services, IConfiguration configuration)
    {
        services.RegisterPostgres<NotificationDbContext>(configuration);
        services.AddHostedService<DatabaseInitializer>();
        services.AddHostedService<NotificationCleanupService>();
        services.AddScoped<INotificationRepository, PostgresNotificationRepository>();
        return services;
    }
}
