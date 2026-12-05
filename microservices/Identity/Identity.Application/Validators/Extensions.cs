using Identity.Application.Commands.ForgotPassword;
using Identity.Application.Commands.ResendConfirmationEmail;
using Identity.Application.Commands.ResetPassword;
using Identity.Application.Commands.ConfirmEmail;
using Identity.Application.Commands.UpdatePreferences;
using Identity.Application.Commands.Unsubscribe;
using Identity.Application.Queries.SignIn;
using Identity.Application.Queries.SignUp;
using Microsoft.Extensions.DependencyInjection;
using Shared.Application;


namespace Identity.Application.Validators;

internal static class Extensions
{
    public static IServiceCollection AddValidators(this IServiceCollection services)
    {
        // Requests are validated by the shared validation filter (Shared.Infrastructure), which answers
        // 400 VALIDATION_FAILED with error codes and messages in the request language.

        services.AddScopedValidator<SignUp, SignUpValidator>();
        services.AddScopedValidator<SignIn, SignInValidator>();
        services.AddScopedValidator<ConfirmEmail, ConfirmEmailValidator>();
        services.AddScopedValidator<ResendConfirmationEmail, ResendConfirmationEmailValidator>();
        services.AddScopedValidator<ForgotPassword, ForgotPasswordValidator>();
        services.AddScopedValidator<ResetPassword, ResetPasswordValidator>();
        services.AddScopedValidator<UpdatePreferences, UpdatePreferencesValidator>();
        services.AddScopedValidator<Unsubscribe, UnsubscribeValidator>();
        return services;
    }
}