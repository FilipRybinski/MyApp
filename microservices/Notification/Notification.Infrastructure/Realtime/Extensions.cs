using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace Notification.Infrastructure.Realtime;

public static class Extensions
{
    internal static IServiceCollection AddRealtime(this IServiceCollection services, IHostEnvironment environment)
    {
        services.AddSignalR(options =>
        {
            options.EnableDetailedErrors = environment.IsDevelopment();
            // The hub receives nothing from clients but the handshake and pings.
            options.MaximumReceiveMessageSize = 4 * 1024;
        });
        return services;
    }

    public static WebApplication MapNotificationHub(this WebApplication app)
    {
        app.MapHub<NotificationHub>(NotificationHub.Path, options =>
        {
            options.Transports = HttpTransportType.WebSockets | HttpTransportType.ServerSentEvents |
                                 HttpTransportType.LongPolling;
        });
        return app;
    }
}
