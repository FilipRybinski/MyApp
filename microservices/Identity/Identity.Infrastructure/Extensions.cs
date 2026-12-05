using Identity.Core.Resources;
using Shared.Infrastructure.Localization;
using Identity.Infrastructure.Authorization;
using Identity.Infrastructure.Clients;
using Identity.Application.Services;
using Identity.Infrastructure.DAL;
using Identity.Infrastructure.Http;
using Identity.Infrastructure.Messaging;
using Identity.Infrastructure.Security;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Shared.Infrastructure;

namespace Identity.Infrastructure;

public static class Extensions
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddPostgres(configuration);
        services.AddSecurity();
        services.AddAuth();
        services.AddHttpContextAccessor();
        services.AddScoped<IRequestLanguage, RequestLanguage>();
        services.AddClients(configuration);
        services.AddMessaging(configuration);
        services.AddSharedInfrastructure(configuration);
        services.AddMessages(IdentityMessages.ResourceManager);
        
        return services;
    }
    
}