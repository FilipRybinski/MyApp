using Microsoft.AspNetCore.OutputCaching;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Shared.Infrastructure;
using StackExchange.Redis;

namespace Gateway.Api.Caching;

internal static class Extensions
{
    private static bool _enabled;

    /// <summary>
    /// Registers the gateway response cache: Redis when <c>RedisConnectionString</c> is set, memory otherwise,
    /// with <see cref="GatewayOutputCachePolicy"/> applied to every proxied request.
    /// </summary>
    public static IServiceCollection AddGatewayCache(this IServiceCollection services, IConfiguration configuration)
    {
        var section = configuration.GetSection(nameof(OutputCacheConfiguration));
        services.Configure<OutputCacheConfiguration>(section);
        var settings = configuration.GetOptions<OutputCacheConfiguration>(nameof(OutputCacheConfiguration));

        _enabled = settings.Enabled;
        if (!_enabled)
        {
            return services;
        }

        if (!string.IsNullOrWhiteSpace(settings.RedisConnectionString))
        {
            services.AddStackExchangeRedisOutputCache(redis =>
            {
                var redisOptions = ConfigurationOptions.Parse(settings.RedisConnectionString);
                redisOptions.AbortOnConnectFail = false;
                var timeout = (int)settings.RedisTimeout.TotalMilliseconds;
                redisOptions.ConnectTimeout = timeout;
                redisOptions.AsyncTimeout = timeout;
                redisOptions.SyncTimeout = timeout;
                redis.ConfigurationOptions = redisOptions;
                redis.InstanceName = settings.InstanceName;
            });
        }

        services.AddOutputCache(cache =>
        {
            cache.MaximumBodySize = settings.MaximumBodySize;
            cache.DefaultExpirationTimeSpan = settings.DefaultExpiration;
            cache.AddBasePolicy(policy => policy.AddPolicy<GatewayOutputCachePolicy>());
        });

        services.DecorateOutputCacheStore(settings);

        return services;
    }

    /// <summary>
    /// Serves cached responses, and after a successful write (POST, PUT, PATCH, DELETE) through a route
    /// evicts everything cached for that route, so the next read sees the change.
    /// </summary>
    public static WebApplication UseGatewayCache(this WebApplication app)
    {
        if (!_enabled)
        {
            return app;
        }

        app.UseOutputCache();
        app.Use(EvictRouteOnWriteAsync);

        return app;
    }

    private static async Task EvictRouteOnWriteAsync(HttpContext context, RequestDelegate next)
    {
        await next(context);

        var method = context.Request.Method;
        if (HttpMethods.IsGet(method) || HttpMethods.IsHead(method) || HttpMethods.IsOptions(method)
            || HttpMethods.IsTrace(method))
        {
            return;
        }

        if (context.Response.StatusCode is < 200 or >= 400)
        {
            return;
        }

        if (GatewayOutputCachePolicy.GetRoute(context) is not { } route)
        {
            return;
        }

        var store = context.RequestServices.GetRequiredService<IOutputCacheStore>();
        await store.EvictByTagAsync(GatewayOutputCachePolicy.RouteTag(route.RouteId), CancellationToken.None);
    }

    private static void DecorateOutputCacheStore(this IServiceCollection services, OutputCacheConfiguration settings)
    {
        var descriptor = services.Last(d => d.ServiceType == typeof(IOutputCacheStore));
        services.RemoveAll<IOutputCacheStore>();

        services.AddSingleton<IOutputCacheStore>(provider => new ResilientOutputCacheStore(
            CreateInner(provider, descriptor),
            settings,
            TimeProvider.System,
            provider.GetRequiredService<ILogger<ResilientOutputCacheStore>>()));
    }

    private static IOutputCacheStore CreateInner(IServiceProvider provider, ServiceDescriptor descriptor) =>
        (IOutputCacheStore)(descriptor.ImplementationInstance
                            ?? descriptor.ImplementationFactory?.Invoke(provider)
                            ?? ActivatorUtilities.CreateInstance(provider, descriptor.ImplementationType!));
}
