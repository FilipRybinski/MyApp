namespace Notification.Application.Validators;

/// <summary>Codes of Notification's own validation errors (<c>errors.{field}[].code</c>), stable for the frontend.</summary>
public static class ValidationCodes
{
    public const string InvalidLink = "INVALID_LINK";
    public const string MustBeFuture = "MUST_BE_FUTURE";
    public const string InvalidType = "INVALID_TYPE";
    public const string TooManyItems = "TOO_MANY_ITEMS";
}
