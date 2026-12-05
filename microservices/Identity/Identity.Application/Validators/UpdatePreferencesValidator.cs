using Identity.Core.Resources;
using FluentValidation;
using Identity.Application.Commands.UpdatePreferences;
using Identity.Core.Preferences;

namespace Identity.Application.Validators;

internal sealed class UpdatePreferencesValidator : AbstractValidator<UpdatePreferences>
{
    public UpdatePreferencesValidator()
    {
        RuleFor(p => p.Theme)
            .Must(value => PreferenceValues.TryParseTheme(value, out _))
            .When(p => p.Theme is not null)
            .WithErrorCode(ValidationCodes.InvalidTheme)
            .WithMessage(_ => string.Format(IdentityMessages.InvalidTheme, string.Join(", ", PreferenceValues.Themes)));

        RuleFor(p => p.Language)
            .Must(value => PreferenceValues.TryParseLanguage(value, out _))
            .When(p => p.Language is not null)
            .WithErrorCode(ValidationCodes.InvalidLanguage)
            .WithMessage(_ => string.Format(IdentityMessages.InvalidLanguage, string.Join(", ", PreferenceValues.Languages)));
    }
}
