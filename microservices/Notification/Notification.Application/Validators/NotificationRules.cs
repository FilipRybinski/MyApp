using FluentValidation;
using Notification.Core.Entities;
using Notification.Core.Resources;

namespace Notification.Application.Validators;

/// <summary>
/// Shared rules. Built-in validators (NotEmpty, MaximumLength) bring their own Polish and English messages;
/// the custom ones use <see cref="NotificationMessages"/>, read when validating (lambda), so in the request language.
/// </summary>
internal static class NotificationRules
{
    public static IRuleBuilderOptions<T, string> NotificationTitle<T>(this IRuleBuilder<T, string> rule) =>
        rule.NotEmpty().MaximumLength(NotificationItem.TitleMaxLength);

    public static IRuleBuilderOptions<T, string> NotificationText<T>(this IRuleBuilder<T, string> rule) =>
        rule.NotEmpty().MaximumLength(NotificationItem.TextMaxLength);

    /// <summary>An app path (<c>/app/...</c>, not <c>//host</c>) or an https URL; never <c>javascript:</c> and the like.</summary>
    public static IRuleBuilderOptions<T, string?> NotificationLink<T>(this IRuleBuilder<T, string?> rule) =>
        rule.Must(BeSafeLink)
            .WithErrorCode(ValidationCodes.InvalidLink)
            .WithMessage(_ => NotificationMessages.InvalidLink);

    public static IRuleBuilderOptions<T, DateTime?> FutureExpiry<T>(this IRuleBuilder<T, DateTime?> rule) =>
        rule.Must(v => v is null || v.Value.ToUniversalTime() > DateTime.UtcNow)
            .WithErrorCode(ValidationCodes.MustBeFuture)
            .WithMessage(_ => NotificationMessages.MustBeFuture);

    private static bool BeSafeLink(string? link)
    {
        if (string.IsNullOrWhiteSpace(link))
        {
            return true;
        }

        var value = link.Trim();
        if (value.Length > NotificationItem.LinkMaxLength)
        {
            return false;
        }

        if (value.StartsWith('/'))
        {
            return !value.StartsWith("//") && !value.StartsWith("/\\");
        }

        return Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps;
    }
}
