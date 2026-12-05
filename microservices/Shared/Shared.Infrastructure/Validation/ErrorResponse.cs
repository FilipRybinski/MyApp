using System.Text.Json.Serialization;

namespace Shared.Infrastructure.Validation;

/// <summary>
/// Body of every error response: <c>{ code, reason }</c>, plus <c>errors</c> for validation.
/// <c>reason</c> and <c>message</c> are in the request language and can be shown to the user;
/// <c>code</c> values are stable, for the frontend's own handling and translations.
/// </summary>
public sealed record ErrorResponse(
    string Code,
    string Reason,
    [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    IReadOnlyDictionary<string, IReadOnlyList<FieldError>>? Errors = null)
{
    public const string ValidationFailedCode = "VALIDATION_FAILED";
}

/// <summary>One problem of one field.</summary>
/// <param name="Code">E.g. <c>NotEmpty</c>, <c>MaximumLength</c>, <c>EMAIL_TAKEN</c>.</param>
/// <param name="Message">Translated text.</param>
/// <param name="Params">Values for the frontend's own message (e.g. <c>maxLength</c>); never the field value.</param>
public sealed record FieldError(string Code, string Message, IReadOnlyDictionary<string, object> Params);
