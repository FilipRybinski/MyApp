using System.Globalization;

namespace Shared.Core.Localization;

/// <summary>
/// Switches the UI culture (language of resource messages) for work done outside a request, e.g. an e-mail
/// in the recipient's language or a realtime push per language. Number and date formats are not touched.
/// <code>using (LanguageScope.Use(user.Language)) { var title = Messages.Title; }</code>
/// </summary>
public static class LanguageScope
{
    public static IDisposable Use(string? language)
    {
        var previous = CultureInfo.CurrentUICulture;
        CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo(SupportedLanguages.Normalize(language));
        return new Restore(previous);
    }

    private sealed class Restore(CultureInfo previous) : IDisposable
    {
        public void Dispose() => CultureInfo.CurrentUICulture = previous;
    }
}
