using Identity.Application.Services;
using Identity.Core.Configuration;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Identity.Infrastructure.Clients;

internal static class Extensions
{
    public static IServiceCollection AddClients(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<AccountLinksConfiguration>(configuration.GetRequiredSection(nameof(AccountLinksConfiguration)));
        // Optional: without the section the default version from TermsConfiguration is saved.
        services.Configure<TermsConfiguration>(configuration.GetSection(nameof(TermsConfiguration)));
        services.AddScoped<IActionTokensClient, ActionTokensClient>();
        return services;
    }
}
