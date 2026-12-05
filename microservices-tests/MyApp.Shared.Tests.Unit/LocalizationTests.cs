using Shared.Core.Localization;
using Shared.Core.Resources;

namespace MyApp.Shared.Tests.Unit;

public class LocalizationTests
{
    [Theory]
    [InlineData("pl", "pl")]
    [InlineData("PL-pl", "pl")]
    [InlineData("en-US", "en")]
    [InlineData("en_GB", "en")]
    [InlineData("de", "pl")]
    [InlineData("", "pl")]
    [InlineData(null, "pl")]
    public void Normalize(string? input, string expected) => Assert.Equal(expected, SupportedLanguages.Normalize(input));

    [Fact]
    public void Resources_follow_the_language_scope()
    {
        using (LanguageScope.Use("pl"))
        {
            Assert.Equal("Popraw zaznaczone pola.", SharedMessages.ValidationFailed);
        }

        using (LanguageScope.Use("en"))
        {
            Assert.Equal("Correct the highlighted fields.", SharedMessages.ValidationFailed);
        }
    }

    [Fact]
    public void Scope_restores_the_previous_language()
    {
        using var outer = LanguageScope.Use("en");
        using (LanguageScope.Use("pl"))
        {
        }

        Assert.Equal("en", System.Globalization.CultureInfo.CurrentUICulture.Name);
    }
}
