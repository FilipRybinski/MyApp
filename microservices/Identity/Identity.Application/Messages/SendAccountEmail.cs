namespace Identity.Application.Messages;

/// <summary>Which account e-mail to send.</summary>
public enum AccountEmailKind
{
    Confirmation = 1,
    PasswordReset = 2,
}

/// <summary>
/// Identity's own queue message (not a contract for other services): "send this account e-mail". Published with the
/// data change that needs it (a new account, a reset request) and handled in the background, where issuing the token
/// in ActionTokens and handing the e-mail to Mailer are retried until they succeed. The request that published it
/// never waits for either service.
/// </summary>
/// <param name="Id">Id of the operation; the token is issued with it (retries skip the cooldown) and the e-mail carries it.</param>
public sealed record SendAccountEmail(Guid Id, Guid UserId, AccountEmailKind Kind);
