using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Mailer.Infrastructure.DAL;
using Mailer.Infrastructure.Mailbox;
using Mailer.Infrastructure.RabbitMQ;
using Shared.Infrastructure;

namespace Mailer.Infrastructure;

public static class Extensions
{
    public static IServiceCollection AddMailerInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddMailbox(configuration);
        services.AddPostgres(configuration);
        services.AddMassTransitRabbitMq(configuration);
        services.AddSharedInfrastructure(configuration);
        return services;
    }
}