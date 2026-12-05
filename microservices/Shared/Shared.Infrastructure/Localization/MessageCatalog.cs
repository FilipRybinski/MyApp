using System.Globalization;
using System.Resources;
using Microsoft.Extensions.Options;

namespace Shared.Infrastructure.Localization;

/// <summary>Message resources (.resx) a service registered with <see cref="Extensions.AddMessages"/>.</summary>
public sealed class MessageCatalogOptions
{
    internal List<ResourceManager> Resources { get; } = [];
}

/// <summary>
/// Looks a key up in the registered resources, in the current UI culture (set per request from
/// <c>Accept-Language</c>). The service's own resources win over the shared ones.
/// </summary>
public sealed class MessageCatalog(IOptions<MessageCatalogOptions> options)
{
    private readonly IReadOnlyList<ResourceManager> _resources = options.Value.Resources;

    /// <summary>The translated text, or null when no resource has the key.</summary>
    public string? Find(string key, params object[] args)
    {
        var culture = CultureInfo.CurrentUICulture;
        foreach (var resource in _resources)
        {
            var value = resource.GetString(key, culture);
            if (value is null)
            {
                continue;
            }

            return args.Length == 0 ? value : string.Format(culture, value, args);
        }

        return null;
    }
}
