using FluentValidation;
using Identity.Application.Commands.ConfirmEmail;
using Identity.Application.Commands.ForgotPassword;
using Identity.Application.Commands.ResendConfirmationEmail;
using Identity.Application.Commands.ResetPassword;
using Identity.Application.Commands.Unsubscribe;
using Identity.Core.Resources;

namespace Identity.Application.Validators;

internal static class AccountRules
{
    public const int EmailMaxLength = 254;
    public const int PasswordMinLength = 8;
    public const int TokenMaxLength = 128;

    /// <summary>A password the user sets (sign-up, reset): at least 8 characters and one digit (BACKEND-FR-TECH § 2.1).</summary>
    public static IRuleBuilderOptions<T, string> NewPassword<T>(this IRuleBuilderInitial<T, string> rule) =>
        rule
            .Cascade(CascadeMode.Stop)
            .NotEmpty()
            .MinimumLength(PasswordMinLength)
            .Must(value => value.Any(char.IsAsciiDigit))
            .WithErrorCode(ValidationCodes.PasswordNeedsDigit)
            .WithMessage(_ => IdentityMessages.PasswordNeedsDigit);
}

internal sealed class ConfirmEmailValidator : AbstractValidator<ConfirmEmail>
{
    public ConfirmEmailValidator() =>
        RuleFor(p => p.Token).NotEmpty().MaximumLength(AccountRules.TokenMaxLength);
}

internal sealed class ResendConfirmationEmailValidator : AbstractValidator<ResendConfirmationEmail>
{
    public ResendConfirmationEmailValidator() =>
        RuleFor(p => p.Email).NotEmpty().MaximumLength(AccountRules.EmailMaxLength).EmailAddress();
}

internal sealed class ForgotPasswordValidator : AbstractValidator<ForgotPassword>
{
    public ForgotPasswordValidator() =>
        RuleFor(p => p.Email).NotEmpty().MaximumLength(AccountRules.EmailMaxLength).EmailAddress();
}

internal sealed class ResetPasswordValidator : AbstractValidator<ResetPassword>
{
    public ResetPasswordValidator()
    {
        RuleFor(p => p.Token).NotEmpty().MaximumLength(AccountRules.TokenMaxLength);
        RuleFor(p => p.Password).NewPassword();
    }
}

internal sealed class UnsubscribeValidator : AbstractValidator<Unsubscribe>
{
    public UnsubscribeValidator() =>
        RuleFor(p => p.Token).NotEmpty().MaximumLength(AccountRules.TokenMaxLength);
}
