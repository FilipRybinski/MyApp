using Shared.Core.Abstractions;

namespace Mailer.Contracts;

/// <summary>Asks Mailer to send the password reset message (template reset-password).</summary>
/// <param name="Id">Id of the message, for idempotency and logs.</param>
/// <param name="Email">Recipient.</param>
/// <param name="Name">First name used in the greeting.</param>
/// <param name="ResetUrl">Link to the "set a new password" page; it carries the action token.</param>
/// <param name="ValidFor">How long the link works, shown in the message (e.g. "60 minut").</param>
/// <param name="RequestInfo">Optional details of the request (date, browser), shown so the user can spot a stranger.</param>
/// <param name="Language">Language of the e-mail: <c>pl</c> or <c>en</c> (the recipient's preference); anything else falls back to Polish.</param>
public sealed record ResetPasswordEmail(
    Guid Id,
    string Email,
    string Name,
    string ResetUrl,
    TimeSpan ValidFor,
    string? RequestInfo = null,
    string Language = "pl") : ICommand;
