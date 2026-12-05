namespace Identity.Core.Preferences;

public enum UserTheme
{
    Light,
    Dark,

    /// <summary>Follows the operating system (<c>prefers-color-scheme</c>).</summary>
    System,
}
