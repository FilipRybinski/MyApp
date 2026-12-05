using System.Reflection;
using Identity.Application.Handlers;
using Identity.Application.Services;
using Identity.Application.Validators;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Shared.Application.CQRS;

namespace Identity.Application;

public static class Extensions
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddCQRS(Assembly.GetExecutingAssembly());
        services.AddHandlers();
        services.AddValidators();
        services.TryAddSingleton(TimeProvider.System);
        services.AddScoped<IAccountEmails, AccountEmails>();
        return services;
    }
}
