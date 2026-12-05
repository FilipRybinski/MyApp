using Identity.Application.Services;
using Identity.Infrastructure.DAL.Context;
using Identity.Infrastructure.Messaging.Consumers;
using MassTransit;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Shared.Core.Configuration;
using Shared.Infrastructure;

namespace Identity.Infrastructure.Messaging;

internal static class Extensions
{
    private const string EndpointPrefix = "identity";

    /// <summary>
    /// MassTransit on RabbitMQ (in memory when <c>RabbitMqConfiguration.Host</c> is empty: e-mails then stay inside
    /// this process and never reach Mailer; for local runs without RabbitMQ only):
    /// <list type="bullet">
    /// <item>EF outbox: messages are saved with the data change and delivered after the commit;</item>
    /// <item>queue <c>identity-send-account-email</c>: issues the token and publishes the e-mail for Mailer,
    /// retried while ActionTokens or RabbitMQ are unavailable; the EF inbox drops duplicates.</item>
    /// </list>
    /// </summary>
    public static IServiceCollection AddMessaging(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<RabbitMqConfiguration>(configuration.GetSection(nameof(RabbitMqConfiguration)));
        var rabbitMq = configuration.GetOptions<RabbitMqConfiguration>(nameof(RabbitMqConfiguration));

        services.AddScoped<IMessagePublisher, MessagePublisher>();

        services.AddMassTransit(config =>
        {
            config.SetEndpointNameFormatter(new KebabCaseEndpointNameFormatter(EndpointPrefix, false));
            config.AddConsumer<SendAccountEmailConsumer>();

            config.AddEntityFrameworkOutbox<IdentityDbContext>(outbox =>
            {
                // E-mails wait for the outbox delivery: poll often so the link arrives within seconds.
                outbox.QueryDelay = TimeSpan.FromSeconds(1);
                outbox.UsePostgres();
                outbox.UseBusOutbox();
            });

            config.AddConfigureEndpointsCallback((context, _, endpoint) =>
            {
                // ActionTokens or RabbitMQ may be down for a while: retry before the message lands in _error.
                endpoint.UseMessageRetry(retry => retry.Intervals(
                    TimeSpan.FromSeconds(5), TimeSpan.FromSeconds(30), TimeSpan.FromMinutes(2), TimeSpan.FromMinutes(10)));
                endpoint.UseEntityFrameworkOutbox<IdentityDbContext>(context);
            });

            if (string.IsNullOrWhiteSpace(rabbitMq.Host))
            {
                config.UsingInMemory((context, bus) =>
                {
                    context.GetRequiredService<ILoggerFactory>().CreateLogger("Identity.Messaging")
                        .LogWarning("RabbitMqConfiguration.Host is empty: in-memory bus, account e-mails never reach Mailer");
                    bus.ConfigureEndpoints(context);
                });
                return;
            }

            config.UsingRabbitMq((context, bus) =>
            {
                bus.Host(rabbitMq.Host);
                bus.ConfigureEndpoints(context);
            });
        });

        return services;
    }
}
