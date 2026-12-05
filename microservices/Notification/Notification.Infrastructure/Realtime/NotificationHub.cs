using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Logging;
using Shared.Core.Localization;
using Shared.Core.Policies;

namespace Notification.Infrastructure.Realtime;

/// <summary>
/// Live notifications. Everybody may connect: guests get public notifications, a signed-in user
/// (session cookie <c>token</c>) also gets personal ones and state changes from their other tabs.
/// The hub only pushes (<see cref="NotificationClientMethods"/>); all changes go through the HTTP API.
/// <para>
/// Language: <c>/Notification/hub?lang=pl|en</c> (a browser WebSocket cannot set <c>Accept-Language</c>
/// to the app language); without it the request's <c>Accept-Language</c>, then Polish. A connection joins
/// the groups of its language, so labels and generated titles arrive translated.
/// </para>
/// </summary>
public sealed class NotificationHub(ILogger<NotificationHub> logger) : Hub
{
    public const string Path = "/Notification/hub";
    public const string LanguageQueryKey = "lang";

    public static string PublicGroup(string language) => $"public:{language}";

    public static string UserGroup(Guid userId, string language) => $"user:{userId:N}:{language}";

    public override async Task OnConnectedAsync()
    {
        var httpContext = Context.GetHttpContext();
        var language = ResolveLanguage(httpContext);

        await Groups.AddToGroupAsync(Context.ConnectionId, PublicGroup(language));

        // The hub accepts guests, so there is no [Authorize]; the cookie is checked here. A token that
        // expires while connected keeps the connection; the client reconnects after sign-in or sign-out.
        if (httpContext is not null)
        {
            var result = await httpContext.AuthenticateAsync(AuthPolicies.External);
            if (result.Succeeded
                && Guid.TryParse(result.Principal.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, UserGroup(userId, language));
                logger.LogDebug("Connection {ConnectionId} joined as user {UserId} ({Language})", Context.ConnectionId,
                    userId, language);
            }
        }

        await base.OnConnectedAsync();
    }

    private static string ResolveLanguage(Microsoft.AspNetCore.Http.HttpContext? httpContext)
    {
        var requested = httpContext?.Request.Query[LanguageQueryKey].ToString();
        if (!string.IsNullOrWhiteSpace(requested))
        {
            return SupportedLanguages.Normalize(requested);
        }

        var culture = httpContext?.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name;
        return SupportedLanguages.Normalize(culture);
    }
}
