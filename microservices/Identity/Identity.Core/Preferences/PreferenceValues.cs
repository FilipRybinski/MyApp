using System.Diagnostics.CodeAnalysis;

namespace Identity.Core.Preferences;

/// <summary>
/// Text form of the preference values, shared by the API and the database: <c>light|dark|system</c> and <c>pl|en</c>.
/// </summary>
public static class PreferenceValues
{
    public static readonly IReadOnlyList<string> Themes = Enum.GetValues<UserTheme>().Select(ToValue).ToArray();
    public static readonly IReadOnlyList<string> Languages = Enum.GetValues<UserLanguage>().Select(ToValue).ToArray();

    public static string ToValue(UserTheme theme) => theme.ToString().ToLowerInvariant();

    public static string ToValue(UserLanguage language) => language.ToString().ToLowerInvariant();

    public static UserTheme ParseTheme(string value) =>
        TryParseTheme(value, out var theme) ? theme : throw new ArgumentOutOfRangeException(nameof(value), value, "Unknown theme");

    public static UserLanguage ParseLanguage(string value) =>
        TryParseLanguage(value, out var language) ? language : throw new ArgumentOutOfRangeException(nameof(value), value, "Unknown language");

    public static bool TryParseTheme([NotNullWhen(true)] string? value, out UserTheme theme) => TryParse(value, out theme);

    public static bool TryParseLanguage([NotNullWhen(true)] string? value, out UserLanguage language) => TryParse(value, out language);

    // Enum.TryParse alone would also accept numbers ("1") and names with different spacing.
    private static bool TryParse<TEnum>(string? value, out TEnum result) where TEnum : struct, Enum
    {
        result = default;
        if (string.IsNullOrWhiteSpace(value))
        {
            return false;
        }

        foreach (var candidate in Enum.GetValues<TEnum>())
        {
            if (string.Equals(candidate.ToString(), value.Trim(), StringComparison.OrdinalIgnoreCase))
            {
                result = candidate;
                return true;
            }
        }

        return false;
    }
}
