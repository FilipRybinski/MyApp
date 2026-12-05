using System.Globalization;

namespace Mailer.Infrastructure.Mailbox.Rendering;

/// <summary>Languages the e-mail templates exist in. Polish is the design's original; English templates live in Templates/en.</summary>
internal enum EmailLanguage
{
    Pl,
    En,
}

internal static class EmailLanguages
{
    /// <summary><c>pl</c>/<c>en</c> from a contract (any case); anything else is Polish.</summary>
    public static EmailLanguage Parse(string? value) =>
        string.Equals(value?.Trim(), "en", StringComparison.OrdinalIgnoreCase) ? EmailLanguage.En : EmailLanguage.Pl;

    /// <summary>"60 minut" / "60 minutes".</summary>
    public static string FormatDuration(this EmailLanguage language, TimeSpan duration) =>
        language == EmailLanguage.En ? EnglishDuration.Format(duration) : PolishDuration.Format(duration);

    /// <summary>UTC time in Polish time: "5 grudnia 2026, 14:03" / "5 December 2026, 14:03".</summary>
    public static string FormatDate(this EmailLanguage language, DateTime utc) =>
        language == EmailLanguage.En ? PolishDate.Format(utc, CultureInfo.GetCultureInfo("en-GB")) : PolishDate.Format(utc);
}
