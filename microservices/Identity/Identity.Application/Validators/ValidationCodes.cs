namespace Identity.Application.Validators;

/// <summary>Codes of Identity's own validation errors (<c>errors.{field}[].code</c>), stable for the frontend.</summary>
public static class ValidationCodes
{
    public const string EmailTaken = "EMAIL_TAKEN";
    public const string PasswordNeedsDigit = "PASSWORD_NEEDS_DIGIT";
    public const string TermsNotAccepted = "TERMS_NOT_ACCEPTED";
    public const string InvalidLanguage = "INVALID_LANGUAGE";
    public const string InvalidTheme = "INVALID_THEME";
}
