using Identity.Application.Services;
using Identity.Core.Preferences;
using Microsoft.AspNetCore.Http;

namespace Identity.Infrastructure.Http;

internal sealed class RequestLanguage(IHttpContextAccessor httpContextAccessor) : IRequestLanguage
{
    public UserLanguage? Get()
    {
        var acceptLanguage = httpContextAccessor.HttpContext?.Request.GetTypedHeaders().AcceptLanguage;
        if (acceptLanguage is null)
        {
            return null;
        }

        // "en-US;q=0.9, pl;q=0.8": the highest quality wins, the order in the header breaks ties
        // (OrderByDescending is stable). q=0 means "not acceptable".
        foreach (var entry in acceptLanguage
                     .Where(l => l.Quality is not 0)
                     .OrderByDescending(l => l.Quality ?? 1))
        {
            var primaryTag = entry.Value.Value?.Split('-')[0];
            if (PreferenceValues.TryParseLanguage(primaryTag, out var language))
            {
                return language;
            }
        }

        return null;
    }
}
