using MassTransit;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Notification.Application.Abstractions;
using Notification.Infrastructure.DAL.Context;
using Notification.Infrastructure.Messaging.Consumers;
using Shared.Core.Configuration;
using Shared.Infrastructure;

namespace Notification.Infrastructure.Messaging;

internal static class Extensions
{
    private const string EndpointPrefix = "notification";
    private const string RealtimeEndpointPrefix = "notification-realtime-";

    /// <summary>
    /// MassTransit on RabbitMQ (in memory when <c>RabbitMqConfiguration.Host</c> is empty, for a single local instance):
    /// <list type="bullet">
    /// <item>durable queues for commands from other services (<c>PublishAnnouncement</c>, <c>SendUserNotification</c>),
    /// with the EF inbox against duplicates;</item>
    /// <item>EF outbox for everything published (realtime events, Mailer e-mails);</item>
    /// <item>one temporary queue per instance for realtime events, which pushes them to SignalR.</item>
    /// </list>
    /// </summary>
    public static IServiceCollection AddMessaging(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<RabbitMqConfiguration>(configuration.GetSection(nameof(RabbitMqConfiguration)));
        var rabbitMq = configuration.GetOptions<RabbitMqConfiguration>(nameof(RabbitMqConfiguration));
        var realtimeEndpoint = $"{RealtimeEndpointPrefix}{Environment.MachineName.ToLowerInvariant()}-{Guid.NewGuid():N}";

        services.AddScoped<IIntegrationEventPublisher, IntegrationEventPublisher>();

        services.AddMassTransit(config =>
        {
            config.SetEndpointNameFormatter(new KebabCaseEndpointNameFormatter(EndpointPrefix, false));

            config.AddConsumer<PublishAnnouncementConsumer>();
            config.AddConsumer<SendUserNotificationConsumer>();
            config.AddConsumer<RealtimeNotificationConsumer>().ExcludeFromConfigureEndpoints();

            config.AddEntityFrameworkOutbox<NotificationDbContext>(outbox =>
            {
                // Realtime pushes wait for the outbox delivery, so it is polled often.
                outbox.QueryDelay = TimeSpan.FromSeconds(1);
                outbox.UsePostgres();
                outbox.UseBusOutbox();
            });

            config.AddConfigureEndpointsCallback((context, name, endpoint) =>
            {
                if (!name.StartsWith(RealtimeEndpointPrefix, StringComparison.Ordinal))
                {
                    endpoint.UseEntityFrameworkOutbox<NotificationDbContext>(context);
                }
            });

            if (string.IsNullOrWhiteSpace(rabbitMq.Host))
            {
                config.UsingInMemory((context, bus) =>
                {
                    context.GetRequiredService<ILoggerFactory>().CreateLogger("Notification.Messaging")
                        .LogWarning("RabbitMqConfiguration.Host is empty: in-memory bus, realtime works for this instance only");
                    bus.ReceiveEndpoint(realtimeEndpoint, endpoint =>
                        endpoint.ConfigureConsumer<RealtimeNotificationConsumer>(context));
                    bus.ConfigureEndpoints(context);
                });
                return;
            }

            config.UsingRabbitMq((context, bus) =>
            {
                bus.Host(rabbitMq.Host);
                bus.ReceiveEndpoint(realtimeEndpoint, endpoint =>
                {
                    // Lives as long as the instance: nobody needs realtime events for connections that are gone.
                    endpoint.AutoDelete = true;
                    endpoint.Durable = false;
                    endpoint.ConfigureConsumer<RealtimeNotificationConsumer>(context);
                });
                bus.ConfigureEndpoints(context);
            });
        });

        return services;
    }
}
