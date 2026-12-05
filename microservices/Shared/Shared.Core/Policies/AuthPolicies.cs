namespace Shared.Core.Policies;

public static class AuthPolicies
{
    public const string External = "ExternalPolicy";
    public const string Internal = "InternalPolicy";

    /// <summary>Signed-in user (session cookie) with the <see cref="AdministratorRole"/> role.</summary>
    public const string Admin = "AdminPolicy";

    /// <summary>Role name as Identity puts it in the session token.</summary>
    public const string AdministratorRole = "Administrator";
}
