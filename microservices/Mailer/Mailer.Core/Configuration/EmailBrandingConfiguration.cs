namespace Mailer.Core.Configuration;

/// <summary>Values shared by all templates (footer link).</summary>
public sealed class EmailBrandingConfiguration
{
    /// <summary>Address of the app, e.g. https://fr-tech.pl.</summary>
    public string AppUrl { get; set; } = string.Empty;

    /// <summary>Text of the footer link, e.g. fr-tech.pl; empty derives it from <see cref="AppUrl"/>.</summary>
    public string AppUrlLabel { get; set; } = string.Empty;
}
