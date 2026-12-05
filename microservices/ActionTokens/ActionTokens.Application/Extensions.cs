using System.Reflection;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Shared.Application.CQRS;

namespace ActionTokens.Application;

public static class Extensions
{
    public static IServiceCollection AddActionTokensApplication(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        services.AddCQRS(Assembly.GetExecutingAssembly());
        return services;
    }
}
