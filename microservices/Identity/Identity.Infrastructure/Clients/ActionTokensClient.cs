using System.Net;
using ActionTokens.Contracts;
using Identity.Application.Services;
using InternalClient.DTO;
using InternalClient.Requests;
using Shared.Application.Routes;
using Shared.Core.Configuration;

namespace Identity.Infrastructure.Clients;

internal sealed class ActionTokensClient(IInternalRequestSender sender, IRoutes routes) : IActionTokensClient
{
    private ActionTokensRoutes Routes => routes.RoutesConfiguration.ActionTokensRoutes;

    public Task<IssuedActionToken?> IssueAsync(ActionTokenPurpose purpose, Guid userId, Guid requestId, CancellationToken cancellationToken) =>
        IssueAsync(new IssueActionToken(purpose, userId, RequestId: requestId), cancellationToken);

    public Task<IssuedActionToken?> IssueReusableAsync(ActionTokenPurpose purpose, Guid userId, CancellationToken cancellationToken) =>
        IssueAsync(new IssueActionToken(purpose, userId, MaxUses: null, RevokePrevious: false), cancellationToken);

    private async Task<IssuedActionToken?> IssueAsync(IssueActionToken request, CancellationToken cancellationToken)
    {
        var response = await sender.SendRequestAsync<IssueActionToken, IssuedActionToken>(
            Routes.Issue, HttpMethod.Post, cancellationToken, request);

        if (response.HttpResponse.StatusCode == HttpStatusCode.TooManyRequests) return null;
        response.HttpResponse.EnsureSuccessStatusCode();
        return response.DeserializedResponseBody
               ?? throw new InvalidOperationException("ActionTokens returned no token");
    }

    public async Task<Guid?> CheckAsync(ActionTokenPurpose purpose, string token, CancellationToken cancellationToken)
    {
        var response = await sender.SendRequestAsync<CheckActionToken, CheckedActionToken>(
            Routes.Check, HttpMethod.Post, cancellationToken, new CheckActionToken(purpose, token));

        // 400: unknown, expired, revoked or used up.
        if (response.HttpResponse.StatusCode == HttpStatusCode.BadRequest) return null;
        response.HttpResponse.EnsureSuccessStatusCode();
        return response.DeserializedResponseBody?.SubjectId
               ?? throw new InvalidOperationException("ActionTokens returned no subject for a valid token");
    }

    public async Task<Guid?> ConsumeAsync(ActionTokenPurpose purpose, string token, CancellationToken cancellationToken)
    {
        var response = await sender.SendRequestAsync<ConsumeActionToken, ConsumedActionToken>(
            Routes.Consume, HttpMethod.Post, cancellationToken, new ConsumeActionToken(purpose, token));

        // 400: unknown, expired, revoked or used up. Anything else unexpected is a failure, not a bad link.
        if (response.HttpResponse.StatusCode == HttpStatusCode.BadRequest) return null;
        response.HttpResponse.EnsureSuccessStatusCode();
        return response.DeserializedResponseBody?.SubjectId;
    }

    public async Task RevokeAsync(ActionTokenPurpose purpose, Guid userId, CancellationToken cancellationToken)
    {
        var response = await sender.SendRequestAsync<RevokeActionTokens, InternalClientResponseNoContent>(
            Routes.Revoke, HttpMethod.Post, cancellationToken, new RevokeActionTokens(purpose, userId));
        response.HttpResponse.EnsureSuccessStatusCode();
    }
}
