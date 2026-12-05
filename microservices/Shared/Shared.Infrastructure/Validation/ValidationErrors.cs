using System.Text.Json;
using FluentValidation.Results;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Shared.Core.Resources;

namespace Shared.Infrastructure.Validation;

/// <summary>Builds the 400 <c>VALIDATION_FAILED</c> response from FluentValidation results or model binding errors.</summary>
internal static class ValidationErrors
{
    public const string BodyField = "body";

    // Placeholders that hold the field name or value: never sent (a value may be a password).
    private static readonly HashSet<string> HiddenPlaceholders =
        new(StringComparer.Ordinal) { "PropertyName", "PropertyValue", "PropertyPath", "CollectionIndex" };

    public static ErrorResponse FromFailures(IEnumerable<ValidationFailure> failures)
    {
        var errors = failures
            .GroupBy(f => FieldName(f.PropertyName))
            .ToDictionary(
                g => g.Key,
                g => (IReadOnlyList<FieldError>)g
                    .Select(f => new FieldError(NormalizeCode(f.ErrorCode), f.ErrorMessage, Params(f)))
                    .ToList());

        return new ErrorResponse(ErrorResponse.ValidationFailedCode, SharedMessages.ValidationFailed, errors);
    }

    /// <summary>Model binding errors (malformed JSON, wrong types): texts of System.Text.Json are not shown.</summary>
    public static ErrorResponse FromModelState(ModelStateDictionary modelState)
    {
        var failed = modelState.Where(e => e.Value is { Errors.Count: > 0 }).Select(e => e.Key).ToList();

        // A JSON error on "$.recipientId" also fails the whole parameter ("request"); the precise field is enough.
        // A missing body ("") also fails the parameter: "body" alone says it.
        if (failed.Any(k => k.StartsWith("$.", StringComparison.Ordinal)))
        {
            failed = failed.Where(k => k.StartsWith("$.", StringComparison.Ordinal)).ToList();
        }
        else if (failed.Any(k => k is "" or "$"))
        {
            failed = [""];
        }

        var errors = new Dictionary<string, IReadOnlyList<FieldError>>();
        foreach (var key in failed)
        {
            var field = BindingFieldName(key);
            var message = field == BodyField ? SharedMessages.InvalidBody : SharedMessages.InvalidValue;
            errors[field] = [new FieldError("InvalidValue", message, new Dictionary<string, object>())];
        }

        return new ErrorResponse(ErrorResponse.ValidationFailedCode, SharedMessages.ValidationFailed, errors);
    }

    /// <summary>"Email" → "email", "Ids[0]" → "ids[0]", "Address.Street" → "address.street".</summary>
    public static string FieldName(string propertyPath)
    {
        if (string.IsNullOrEmpty(propertyPath))
        {
            return BodyField;
        }

        return string.Join('.', propertyPath.Split('.').Select(JsonNamingPolicy.CamelCase.ConvertName));
    }

    private static string BindingFieldName(string key)
    {
        if (key is "" or "$")
        {
            return BodyField;
        }

        return FieldName(key.StartsWith("$.", StringComparison.Ordinal) ? key[2..] : key);
    }

    /// <summary>"NotEmptyValidator" → "NotEmpty", "EmailValidator" → "EmailAddress"; custom codes stay.</summary>
    private static string NormalizeCode(string? code)
    {
        if (string.IsNullOrEmpty(code))
        {
            return "InvalidValue";
        }

        if (!code.EndsWith("Validator", StringComparison.Ordinal))
        {
            return code;
        }

        var name = code[..^"Validator".Length];
        return name switch
        {
            "Email" or "AspNetCoreCompatibleEmail" => "EmailAddress",
            "Predicate" or "AsyncPredicate" => "InvalidValue",
            _ => name
        };
    }

    private static IReadOnlyDictionary<string, object> Params(ValidationFailure failure)
    {
        var result = new Dictionary<string, object>();
        if (failure.FormattedMessagePlaceholderValues is null)
        {
            return result;
        }

        foreach (var (key, value) in failure.FormattedMessagePlaceholderValues)
        {
            if (HiddenPlaceholders.Contains(key) || value is null)
            {
                continue;
            }

            if (value is string or bool || value.GetType().IsPrimitive || value is decimal or DateTime or DateTimeOffset)
            {
                result[JsonNamingPolicy.CamelCase.ConvertName(key)] = value;
            }
        }

        return result;
    }
}
