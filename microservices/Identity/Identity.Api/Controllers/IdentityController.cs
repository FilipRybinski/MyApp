using Identity.Application.Commands.ConfirmEmail;
using Identity.Application.Commands.ForgotPassword;
using Identity.Application.Commands.ResendConfirmationEmail;
using Identity.Application.Commands.ResetPassword;
using Identity.Application.Commands.Unsubscribe;
using Identity.Application.Commands.UpdatePreferences;
using Identity.Application.Handlers.IsAuthorized;
using Identity.Application.Handlers.Logout;
using Identity.Application.Queries.SignIn;
using Identity.Application.Queries.SignUp;
using Identity.Core.DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Core.Abstractions;
using Shared.Core.Policies;

namespace Identity.Api.Controllers;

[ApiController]
[Route("[controller]/[action]")]
// Authentication responses are personal: no browser, proxy or the gateway cache may store them.
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class IdentityController(
    IQueryHandler<SignUp, IdentityDto> signUpHandler,
    IQueryHandler<SignIn, IdentityDto> signInHandler,
    IAuthorizedHandler authorizedHandler,
    ILogoutHandler logoutHandler,
    ICommandHandler<ConfirmEmail> confirmEmailHandler,
    ICommandHandler<ResendConfirmationEmail> resendConfirmationEmailHandler,
    ICommandHandler<ForgotPassword> forgotPasswordHandler,
    ICommandHandler<ResetPassword> resetPasswordHandler,
    IQueryHandler<UpdatePreferences, PreferencesDto> updatePreferencesHandler,
    IQueryHandler<Unsubscribe, UnsubscribedDto> unsubscribeHandler)
    : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<IdentityDto>> SignUp(SignUp command, CancellationToken cancellationToken)
    {
        return Ok(await signUpHandler.HandleAsync(command, cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<IdentityDto>> SignIn(SignIn command, CancellationToken cancellationToken)
    {
        return Ok(await signInHandler.HandleAsync(command, cancellationToken));
    }

    [Authorize(Policy = AuthPolicies.External)]
    [HttpGet]
    public ActionResult<bool> Logout()
    {
        return logoutHandler.Handle();
    }

    [HttpGet]
    public async Task<ActionResult<IdentityDto?>> IsAuthorized(CancellationToken cancellationToken)
    {
        return Ok(await authorizedHandler.HandleAsync(cancellationToken));
    }

    /// <summary>Confirms the e-mail address. 400 <c>InvalidAccountLink</c> when the link is invalid or expired.</summary>
    [HttpPost]
    public async Task<ActionResult> ConfirmEmail(ConfirmEmail command, CancellationToken cancellationToken)
    {
        await confirmEmailHandler.HandleAsync(command, cancellationToken);
        return NoContent();
    }

    /// <summary>Sends a new confirmation link. Always 204, so it does not reveal whether the account exists.</summary>
    [HttpPost]
    public async Task<ActionResult> ResendConfirmationEmail(ResendConfirmationEmail command, CancellationToken cancellationToken)
    {
        await resendConfirmationEmailHandler.HandleAsync(command, cancellationToken);
        return NoContent();
    }

    /// <summary>Sends a password reset link. Always 204, so it does not reveal whether the account exists.</summary>
    [HttpPost]
    public async Task<ActionResult> ForgotPassword(ForgotPassword command, CancellationToken cancellationToken)
    {
        await forgotPasswordHandler.HandleAsync(command, cancellationToken);
        return NoContent();
    }

    /// <summary>Sets a new password. 400 <c>InvalidAccountLink</c> when the link is invalid, expired or used.</summary>
    [HttpPost]
    public async Task<ActionResult> ResetPassword(ResetPassword command, CancellationToken cancellationToken)
    {
        await resetPasswordHandler.HandleAsync(command, cancellationToken);
        return NoContent();
    }

    /// <summary>
    /// Partial update of the signed-in user's preferences (theme, language, e-mail notifications): omitted fields stay as they are.
    /// Returns the full preferences. Idempotent; 400 on an unknown theme or language.
    /// </summary>
    [Authorize(Policy = AuthPolicies.External)]
    [HttpPost]
    public async Task<ActionResult<PreferencesDto>> UpdatePreferences(UpdatePreferences command, CancellationToken cancellationToken)
    {
        return Ok(await updatePreferencesHandler.HandleAsync(command, cancellationToken));
    }

    /// <summary>
    /// Turns off e-mail notifications with the token from a notification e-mail; no sign-in needed. Repeating it is harmless.
    /// 200 with the masked address; 400 <c>InvalidAccountLink</c> when the link is invalid or expired.
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<UnsubscribedDto>> Unsubscribe(Unsubscribe command, CancellationToken cancellationToken)
    {
        return Ok(await unsubscribeHandler.HandleAsync(command, cancellationToken));
    }
}
