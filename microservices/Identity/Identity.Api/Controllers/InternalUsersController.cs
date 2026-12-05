using Identity.Application.Queries.CreateUnsubscribeLink;
using Identity.Application.Queries.GetInternalUser;
using Identity.Core.DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Core.Abstractions;
using Shared.Core.Policies;

namespace Identity.Api.Controllers;

/// <summary>User lookups for other services, signed with the internal token only.</summary>
[ApiController]
[Route("Identity/internal/users")]
[Authorize(Policy = AuthPolicies.Internal)]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class InternalUsersController(
    IQueryHandler<GetInternalUser, InternalUserDto?> getInternalUserHandler,
    IQueryHandler<CreateUnsubscribeLink, UnsubscribeLinkDto?> createUnsubscribeLinkHandler)
    : ControllerBase
{
    [HttpGet("{id:guid}")]
    public async Task<ActionResult<InternalUserDto>> Get(Guid id, CancellationToken cancellationToken)
    {
        var user = await getInternalUserHandler.HandleAsync(new GetInternalUser(id), cancellationToken);
        return user is null ? NotFound() : Ok(user);
    }

    /// <summary>A link that turns off the user's e-mail notifications, for <c>{{unsubscribe_url}}</c> in notification e-mails.</summary>
    [HttpPost("{id:guid}/unsubscribe-link")]
    public async Task<ActionResult<UnsubscribeLinkDto>> CreateUnsubscribeLink(Guid id, CancellationToken cancellationToken)
    {
        var link = await createUnsubscribeLinkHandler.HandleAsync(new CreateUnsubscribeLink(id), cancellationToken);
        return link is null ? NotFound() : Ok(link);
    }
}
