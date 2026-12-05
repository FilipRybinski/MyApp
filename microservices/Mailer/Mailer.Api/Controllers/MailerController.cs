using Mailer.Contracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Core.Abstractions;
using Shared.Core.Policies;

namespace Mailer.Api.Controllers;

/// <summary>Queues e-mails for sending. Internal only (other services, with an internal token).</summary>
[ApiController]
[Route("[controller]/[action]")]
[Authorize(Policy = AuthPolicies.Internal)]
public sealed class MailerController(
    ICommandHandler<ConfirmationEmail> confirmationEmailHandler,
    ICommandHandler<ResetPasswordEmail> resetPasswordEmailHandler,
    ICommandHandler<NotificationEmail> notificationEmailHandler) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult> SendConfirmationEmail(ConfirmationEmail command, CancellationToken cancellationToken)
    {
        await confirmationEmailHandler.HandleAsync(command, cancellationToken);
        return Accepted();
    }

    [HttpPost]
    public async Task<ActionResult> SendResetPasswordEmail(ResetPasswordEmail command, CancellationToken cancellationToken)
    {
        await resetPasswordEmailHandler.HandleAsync(command, cancellationToken);
        return Accepted();
    }

    [HttpPost]
    public async Task<ActionResult> SendNotificationEmail(NotificationEmail command, CancellationToken cancellationToken)
    {
        await notificationEmailHandler.HandleAsync(command, cancellationToken);
        return Accepted();
    }
}
