using Microsoft.AspNetCore.OutputCaching;
using Microsoft.Extensions.Options;
using Microsoft.Net.Http.Headers;
using Yarp.ReverseProxy.Configuration;
using Yarp.ReverseProxy.Model;

namespace Gateway.Api.Caching;

/// <summary>
/// Global cache policy of the gateway. It caches only what is safe to share between users:
/// <list type="bullet">
/// <item>GET/HEAD requests without an <c>Authorization</c> header and without a session cookie,</item>
/// <item>200 responses without <c>Set-Cookie</c>, <c>Vary: *</c>, <c>no-store</c>, <c>no-cache</c> or <c>private</c>.</item>
/// </list>
/// A service sets the lifetime with <c>Cache-Control: max-age</c> (or <c>s-maxage</c>); a route can turn
/// the cache off or change the lifetime through its metadata (<see cref="MetadataKey"/>,
/// <see cref="ExpirationMetadataKey"/>).
/// </summary>
internal sealed class GatewayOutputCachePolicy(IOptions<OutputCacheConfiguration> options) : IOutputCachePolicy
{
    /// <summary>Route metadata: <c>"Disabled"</c> turns the cache off for the route.</summary>
    public const string MetadataKey = "OutputCache";

    /// <summary>Route metadata: lifetime as a TimeSpan, e.g. <c>"00:05:00"</c>.</summary>
    public const string ExpirationMetadataKey = "OutputCacheExpiration";

    public const string DisabledValue = "Disabled";

    private readonly OutputCacheConfiguration _configuration = options.Value;
    private readonly string[] _personalizedCookies = options.Value.EffectivePersonalizedCookies;
    private readonly string[] _varyByHeaders = options.Value.EffectiveVaryByHeaders;

    /// <summary>Tag of all entries of one YARP route; evicted when the route gets a successful write.</summary>
    public static string RouteTag(string routeId) => $"route:{routeId}";

    /// <summary>The YARP route that handles the request, or null for a non-proxied endpoint.</summary>
    public static RouteConfig? GetRoute(HttpContext httpContext) =>
        httpContext.GetEndpoint()?.Metadata.GetMetadata<RouteModel>()?.Config;

    ValueTask IOutputCachePolicy.CacheRequestAsync(OutputCacheContext context, CancellationToken cancellationToken)
    {
        var route = GetRoute(context.HttpContext);
        var attempt = route is not null && IsEnabled(route) && IsShareable(context.HttpContext.Request);

        context.EnableOutputCaching = true;
        context.AllowCacheLookup = attempt;
        context.AllowCacheStorage = attempt;
        context.AllowLocking = true;

        if (!attempt)
        {
            return ValueTask.CompletedTask;
        }

        context.ResponseExpirationTimeSpan = Cap(GetRouteExpiration(route!) ?? _configuration.DefaultExpiration);
        context.CacheVaryByRules.QueryKeys = "*";
        context.CacheVaryByRules.HeaderNames = _varyByHeaders;
        context.Tags.Add(RouteTag(route!.RouteId));

        return ValueTask.CompletedTask;
    }

    ValueTask IOutputCachePolicy.ServeFromCacheAsync(OutputCacheContext context, CancellationToken cancellationToken) =>
        ValueTask.CompletedTask;

    ValueTask IOutputCachePolicy.ServeResponseAsync(OutputCacheContext context, CancellationToken cancellationToken)
    {
        var response = context.HttpContext.Response;

        if (response.StatusCode != StatusCodes.Status200OK
            || response.Headers.ContainsKey(HeaderNames.SetCookie)
            || response.Headers.Vary.Any(v => v?.Trim() == "*"))
        {
            context.AllowCacheStorage = false;
            return ValueTask.CompletedTask;
        }

        if (!CacheControlHeaderValue.TryParse(response.Headers.CacheControl.ToString(), out var cacheControl))
        {
            return ValueTask.CompletedTask;
        }

        if (cacheControl.NoStore || cacheControl.NoCache || cacheControl.Private)
        {
            context.AllowCacheStorage = false;
            return ValueTask.CompletedTask;
        }

        if ((cacheControl.SharedMaxAge ?? cacheControl.MaxAge) is { } maxAge)
        {
            if (maxAge <= TimeSpan.Zero)
            {
                context.AllowCacheStorage = false;
                return ValueTask.CompletedTask;
            }

            context.ResponseExpirationTimeSpan = Cap(maxAge);
        }

        return ValueTask.CompletedTask;
    }

    private bool IsShareable(HttpRequest request)
    {
        if (!HttpMethods.IsGet(request.Method) && !HttpMethods.IsHead(request.Method))
        {
            return false;
        }

        if (request.Headers.ContainsKey(HeaderNames.Authorization))
        {
            return false;
        }

        return !_personalizedCookies.Any(request.Cookies.ContainsKey);
    }

    private static bool IsEnabled(RouteConfig route) =>
        route.Metadata?.TryGetValue(MetadataKey, out var value) != true
        || !string.Equals(value, DisabledValue, StringComparison.OrdinalIgnoreCase);

    private static TimeSpan? GetRouteExpiration(RouteConfig route) =>
        route.Metadata?.TryGetValue(ExpirationMetadataKey, out var value) == true
        && TimeSpan.TryParse(value, out var expiration)
            ? expiration
            : null;

    private TimeSpan Cap(TimeSpan expiration) =>
        expiration > _configuration.MaximumExpiration ? _configuration.MaximumExpiration : expiration;
}
