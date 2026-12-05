using System.Globalization;
using System.Net;
using InternalClient.Requests;
using Notification.Application.Abstractions;
using Shared.Application.Routes;

namespace Notification.Infrastructure.Identity;

/// <summary>Reads users from Identity (<c>GET /Identity/internal/users/{id}</c>, internal token).</summary>
internal sealed class IdentityUserDirectory(IInternalRequestSender requestSender, IRoutes routes) : IUserDirectory
{
    public async Task<DirectoryUser?> FindAsync(Guid id, CancellationToken cancellationToken)
    {
        var url = string.Format(CultureInfo.InvariantCulture, routes.RoutesConfiguration.IdentityRoutes.GetUser, id);
        var response = await requestSender.SendRequestAsync<object, IdentityUserResponse>(url, HttpMethod.Get, cancellationToken);

        if (response.HttpResponse.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        response.HttpResponse.EnsureSuccessStatusCode();
        var user = response.DeserializedResponseBody
                   ?? throw new InvalidOperationException($"Identity returned no body for user {id}");
        return new DirectoryUser(user.Id, user.Email, user.Name, user.Surname, user.EmailNotifications, user.Language ?? "pl");
    }

    public async Task<string?> CreateUnsubscribeUrlAsync(Guid id, CancellationToken cancellationToken)
    {
        var url = string.Format(CultureInfo.InvariantCulture, routes.RoutesConfiguration.IdentityRoutes.CreateUnsubscribeLink, id);
        var response = await requestSender.SendRequestAsync<object, UnsubscribeLinkResponse>(url, HttpMethod.Post, cancellationToken);

        if (response.HttpResponse.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        response.HttpResponse.EnsureSuccessStatusCode();
        return response.DeserializedResponseBody?.Url
               ?? throw new InvalidOperationException($"Identity returned no unsubscribe link for user {id}");
    }

    private sealed record IdentityUserResponse(Guid Id, string Email, string Name, string Surname, bool EmailNotifications, string? Language);

    private sealed record UnsubscribeLinkResponse(string Url);
}
