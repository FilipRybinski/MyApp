using ActionTokens.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Core.Abstractions;
using Shared.Core.Policies;

namespace ActionTokens.Api.Controllers;

/// <summary>
/// Tokens for user actions (confirming an e-mail address, resetting a password). Internal only:
/// other services call it with an internal token; it is not routed through the public Gateway.
/// </summary>
[ApiController]
[Route("[controller]/[action]")]
[Authorize(Policy = AuthPolicies.Internal)]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class ActionTokensController(
    IQueryHandler<IssueActionToken, IssuedActionToken?> issueHandler,
    IQueryHandler<ConsumeActionToken, ConsumedActionToken> consumeHandler,
    IQueryHandler<CheckActionToken, CheckedActionToken> checkHandler,
    ICommandHandler<RevokeActionTokens> revokeHandler) : ControllerBase
{
    /// <summary>Issues a token. 429 when the subject got one for this purpose too recently.</summary>
    [HttpPost]
    [ProducesResponseType<IssuedActionToken>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<IssuedActionToken>> Issue(IssueActionToken command, CancellationToken cancellationToken)
    {
        var issued = await issueHandler.HandleAsync(command, cancellationToken);
        return issued is null ? StatusCode(StatusCodes.Status429TooManyRequests) : Ok(issued);
    }

    /// <summary>Uses a token once and returns its subject. 400 <c>InvalidActionToken</c> when it cannot be used.</summary>
    [HttpPost]
    public async Task<ActionResult<ConsumedActionToken>> Consume(ConsumeActionToken command, CancellationToken cancellationToken) =>
        Ok(await consumeHandler.HandleAsync(command, cancellationToken));

    /// <summary>
    /// Whose token it is, without using it. 400 <c>InvalidActionToken</c> when it cannot be used.
    /// POST so the token never lands in URLs and access logs.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<CheckedActionToken>> Check(CheckActionToken query, CancellationToken cancellationToken) =>
        Ok(await checkHandler.HandleAsync(query, cancellationToken));

    [HttpPost]
    public async Task<ActionResult> Revoke(RevokeActionTokens command, CancellationToken cancellationToken)
    {
        await revokeHandler.HandleAsync(command, cancellationToken);
        return NoContent();
    }
}
