using MassTransit;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Mailer.Infrastructure.DAL.Context;
using Mailer.Infrastructure.RabbitMQ.Consumers;
using Shared.Core.Configuration;
using Shared.Infrastructure;

namespace Mailer.Infrastructure.RabbitMQ;

internal static class Extensions
{
    public static IServiceCollection AddMassTransitRabbitMq(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<RabbitMqConfiguration>(configuration.GetRequiredSection(nameof(RabbitMqConfiguration)));
        var rabbitMqConfiguration = configuration.GetOptions<RabbitMqConfiguration>(nameof(RabbitMqConfiguration));
        
        services.AddMassTransit(config =>
        {
            config.AddConsumer<ConfirmationEmailConsumer>();
            config.AddConsumer<ResetPasswordEmailConsumer>();
            config.AddConsumer<NotificationEmailConsumer>();

            config.UsingRabbitMq((context, cfg) =>
            {
                cfg.Host(rabbitMqConfiguration.Host);
                cfg.ConfigureEndpoints(context);
            });
            
            config.AddConfigureEndpointsCallback((context, name, cfg) =>
            {
                // SMTP servers fail now and then: retry before a message lands in the _error queue.
                cfg.UseMessageRetry(r => r.Intervals(
                    TimeSpan.FromSeconds(5), TimeSpan.FromSeconds(30), TimeSpan.FromMinutes(2), TimeSpan.FromMinutes(10)));
                cfg.UseEntityFrameworkOutbox<MailerDbContext>(context);
            });
            
            config.AddEntityFrameworkOutbox<MailerDbContext>(cfg =>
            {
                cfg.QueryDelay = TimeSpan.FromSeconds(10);
                cfg.UsePostgres();
                cfg.UseBusOutbox();
            });
            
        });
        return services;
    }
}