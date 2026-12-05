using System.Text.Json.Serialization;

namespace ActionTokens.Contracts;

/// <summary>What a token allows. A token issued for one purpose is never accepted for another.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<ActionTokenPurpose>))]
public enum ActionTokenPurpose
{
    EmailConfirmation = 1,
    PasswordReset = 2,

    /// <summary>Link in notification e-mails that turns e-mail notifications off; reusable and long-lived.</summary>
    Unsubscribe = 3,
}
