using Microsoft.Extensions.DependencyInjection;
using InternalClient.Requests;
using InternalClient.Tokens;

namespace InternalClient;

public static class Extensions
{
    public static IServiceCollection AddInternalClient(this IServiceCollection services)
    {
        services.AddHttpClient();
        services.AddSingleton<IInternalTokenFactory, InternalTokenFactory>();
        services.AddScoped<IInternalRequestSender, InternalRequestSender>();
        return services;
    }
}
