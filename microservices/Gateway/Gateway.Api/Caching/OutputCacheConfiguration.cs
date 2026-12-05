namespace Gateway.Api.Caching;

/// <summary>
/// Settings of the gateway response cache (section <c>OutputCacheConfiguration</c>).
/// </summary>
public sealed class OutputCacheConfiguration
{
    /// <summary>Turns the cache off entirely when false.</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>
    /// StackExchange.Redis connection string, e.g. <c>localhost:6379</c>.
    /// Empty: responses are cached in the gateway's memory (one instance only).
    /// </summary>
    public string? RedisConnectionString { get; set; }

    /// <summary>Prefix of every Redis key, so several apps can share one Redis.</summary>
    public string InstanceName { get; set; } = "myapp:gateway:";

    /// <summary>How long a response stays cached when neither the route nor the service says otherwise.</summary>
    public TimeSpan DefaultExpiration { get; set; } = TimeSpan.FromSeconds(60);

    /// <summary>Upper limit for lifetimes asked for by a service (<c>Cache-Control: max-age</c>) or a route.</summary>
    public TimeSpan MaximumExpiration { get; set; } = TimeSpan.FromHours(1);

    /// <summary>Largest response body that gets cached, in bytes.</summary>
    public long MaximumBodySize { get; set; } = 1024 * 1024;

    // Arrays default to empty: the configuration binder appends to an existing array instead of replacing it.
    // The defaults apply in EffectivePersonalizedCookies / EffectiveVaryByHeaders.

    /// <summary>
    /// Cookies that make a request personal (the session JWT). A request carrying any of them
    /// is never served from, nor stored in, the cache.
    /// </summary>
    public string[] PersonalizedCookies { get; set; } = [];

    /// <summary>Request headers that are part of the cache key.</summary>
    public string[] VaryByHeaders { get; set; } = [];

    internal string[] EffectivePersonalizedCookies =>
        PersonalizedCookies.Length > 0 ? PersonalizedCookies.Distinct().ToArray() : ["token"];

    internal string[] EffectiveVaryByHeaders =>
        VaryByHeaders.Length > 0
            ? VaryByHeaders.Distinct(StringComparer.OrdinalIgnoreCase).ToArray()
            : ["Origin", "Accept", "Accept-Language", "Accept-Encoding"];

    /// <summary>After a Redis error the cache is bypassed for this long, so requests do not wait on a dead Redis.</summary>
    public TimeSpan FailureCooldown { get; set; } = TimeSpan.FromSeconds(30);

    /// <summary>Redis connect and command timeout: the longest a request waits on Redis before the cache is skipped.</summary>
    public TimeSpan RedisTimeout { get; set; } = TimeSpan.FromSeconds(1);
}
