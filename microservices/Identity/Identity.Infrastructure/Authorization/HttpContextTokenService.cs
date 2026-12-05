using System.Security.Claims;
using Identity.Application.Security;
using Identity.Core.DTO;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using Shared.Core.Configuration;
using Shared.Core.Policies;

namespace Identity.Infrastructure.Authorization;

internal sealed class HttpContextTokenService(
    IHttpContextAccessor httpContextAccessor,
    IOptions<CookieSettingsConfiguration> cookieSettings)
    : IHttpContextTokenService
{
    private const string CookieName = "token";
    private readonly CookieSettingsConfiguration _cookieSettings = cookieSettings.Value;

    private HttpContext HttpContext =>
        httpContextAccessor.HttpContext ?? throw new InvalidOperationException("No active HTTP request.");

    public async Task<Guid?> AuthenticateAsync()
    {
        // Endpoints without [Authorize] are not authenticated by the middleware (no default scheme),
        // so the session cookie is validated here explicitly.
        var result = await HttpContext.AuthenticateAsync(AuthPolicies.External);
        if (!result.Succeeded)
        {
            return null;
        }

        return Guid.TryParse(result.Principal.FindFirstValue(ClaimTypes.NameIdentifier), out var identifier)
            ? identifier
            : null;
    }

    public void Set(JwtDto jwt) =>
        HttpContext.Response.Cookies.Append(CookieName, jwt.AccessToken,
            CreateCookieOptions(DateTimeOffset.UtcNow.AddDays(_cookieSettings.ExpireTime)));

    public void Remove() =>
        HttpContext.Response.Cookies.Append(CookieName, string.Empty,
            CreateCookieOptions(DateTimeOffset.UtcNow.AddDays(-Math.Max(_cookieSettings.ExpireTime, 1))));

    private CookieOptions CreateCookieOptions(DateTimeOffset expires) => new()
    {
        Expires = expires,
        HttpOnly = true,
        Secure = true,
        IsEssential = true,
        SameSite = SameSiteMode.None,
        Path = _cookieSettings.Path,
        Domain = _cookieSettings.Domain,
    };
}
