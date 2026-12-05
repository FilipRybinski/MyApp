using FluentValidation;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Shared.Core.Localization;
using Shared.Infrastructure.Validation;

namespace MyApp.Shared.Tests.Unit;

public class ValidationErrorsTests
{
    private sealed record Request(string Password, string Email, IReadOnlyList<string> Tags);

    private sealed class RequestValidator : AbstractValidator<Request>
    {
        public RequestValidator()
        {
            RuleFor(r => r.Password).NotEmpty();
            RuleFor(r => r.Email).MaximumLength(5).WithErrorCode("CUSTOM_CODE");
            RuleForEach(r => r.Tags).MaximumLength(2);
        }
    }

    private static ErrorResponse Validate(string language)
    {
        using var _ = LanguageScope.Use(language);
        var result = new RequestValidator().Validate(new Request("", "too-long@example.com", ["abc"]));
        return ValidationErrors.FromFailures(result.Errors);
    }

    [Fact]
    public void Codes_fields_and_params()
    {
        var response = Validate("en");

        Assert.Equal("VALIDATION_FAILED", response.Code);
        Assert.Equal("NotEmpty", response.Errors!["password"].Single().Code);
        Assert.Equal("CUSTOM_CODE", response.Errors["email"].Single().Code);

        var tag = response.Errors["tags[0]"].Single();
        Assert.Equal("MaximumLength", tag.Code);
        Assert.Equal(2, tag.Params["maxLength"]);
        // The value may be a password: never echoed back.
        Assert.False(tag.Params.ContainsKey("propertyValue"));
        Assert.False(tag.Params.ContainsKey("propertyName"));
    }

    [Fact]
    public void Messages_are_in_the_request_language()
    {
        var polish = Validate("pl");
        var english = Validate("en");

        Assert.Equal("Popraw zaznaczone pola.", polish.Reason);
        Assert.Equal("Correct the highlighted fields.", english.Reason);
        Assert.NotEqual(polish.Errors!["password"][0].Message, english.Errors!["password"][0].Message);
        Assert.Contains("empty", english.Errors["password"][0].Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void Model_binding_errors_keep_the_precise_field_only()
    {
        var modelState = new ModelStateDictionary();
        modelState.AddModelError("request", "The request field is required.");
        modelState.AddModelError("$.recipientId", "The JSON value could not be converted to System.Guid.");

        var response = ValidationErrors.FromModelState(modelState);

        var field = Assert.Single(response.Errors!);
        Assert.Equal("recipientId", field.Key);
        Assert.Equal("InvalidValue", field.Value.Single().Code);
        // System.Text.Json texts are not shown.
        Assert.DoesNotContain("System.Guid", field.Value.Single().Message);
    }

    [Fact]
    public void Missing_body_is_reported_as_body()
    {
        var modelState = new ModelStateDictionary();
        modelState.AddModelError("", "A non-empty request body is required.");
        modelState.AddModelError("command", "The command field is required.");

        Assert.Equal("body", Assert.Single(ValidationErrors.FromModelState(modelState).Errors!).Key);
    }
}
