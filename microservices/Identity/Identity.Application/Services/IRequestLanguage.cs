using Identity.Core.Preferences;

namespace Identity.Application.Services;

/// <summary>Language the client asked for in the current request (the <c>Accept-Language</c> header).</summary>
public interface IRequestLanguage
{
    /// <summary>The most preferred supported language, or null when the header names none of them.</summary>
    UserLanguage? Get();
}
