using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Mailer.Core.Repositories;
using Mailer.Infrastructure.DAL.Context;
using Mailer.Infrastructure.DAL.Initializer;
using Mailer.Infrastructure.DAL.Repositories;
using Shared.Infrastructure.DAL;

namespace Mailer.Infrastructure.DAL;

internal static class Extensions
{
    public static IServiceCollection AddPostgres(this IServiceCollection services, IConfiguration configuration)
    {
        services.RegisterPostgres<MailerDbContext>(configuration);
        services.AddScoped<IMailerOutBoxRepository, MailerOutBoxRepository>();
        services.AddHostedService<DatabaseInitializer>();
        return services;
    }
}