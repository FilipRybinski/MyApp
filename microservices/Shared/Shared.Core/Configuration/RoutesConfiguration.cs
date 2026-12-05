namespace Shared.Core.Configuration;

public sealed class RoutesConfiguration
{
    public MailerRoutes MailerRoutes { get; set; }
    public NotificationRoutes NotificationRoutes { get; set; }
    public IdentityRoutes IdentityRoutes { get; set; }
    public ActionTokensRoutes ActionTokensRoutes { get; set; }
}

public sealed class MailerRoutes
{
     public string SendConfirmationEmail { get; set; }
     public string SendResetPasswordEmail { get; set; }
     public string SendNotificationEmail { get; set; }
}

/// <summary>ActionTokens is internal only: call it directly, never through the public Gateway.</summary>
public sealed class ActionTokensRoutes
{
    public string Issue { get; set; }
    public string Consume { get; set; }

    /// <summary>Reads a token without using it (the caller consumes it inside its own transaction).</summary>
    public string Check { get; set; }

    public string Revoke { get; set; }
}

public sealed class NotificationRoutes
{
    
}

public sealed class IdentityRoutes
{
    /// <summary>Internal user lookup; <c>{0}</c> is replaced with the user id.</summary>
    public string GetUser { get; set; }

    /// <summary>Internal: creates a link that turns off e-mail notifications; <c>{0}</c> is replaced with the user id.</summary>
    public string CreateUnsubscribeLink { get; set; }
}
