namespace Shared.Core.Localization;

/// <summary>
/// Languages of the API messages. The request language comes from <c>Accept-Language</c>;
/// work without a request (e-mails, realtime pushes) uses the user's language preference.
/// </summary>
public static class SupportedLanguages
{
    public const string Polish = "pl";
    public const string English = "en";

    /// <summary>Used when the client names no supported language.</summary>
    public const string Default = Polish;

    public static readonly IReadOnlyList<string> All = [Polish, English];

    /// <summary>"pl", "PL", "pl-PL" → "pl"; anything unsupported → <see cref="Default"/>.</summary>
    public static string Normalize(string? language)
    {
        if (string.IsNullOrWhiteSpace(language))
        {
            return Default;
        }

        var neutral = language.Trim().Split('-', '_')[0].ToLowerInvariant();
        return All.Contains(neutral) ? neutral : Default;
    }
}
