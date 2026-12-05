namespace Identity.Application.Services;

internal static class EmailMask
{
    /// <summary>"anna@przyklad.pl" → "a•••@przyklad.pl": enough for the owner to recognise, little for anyone else.</summary>
    public static string Mask(string email)
    {
        var at = email.LastIndexOf('@');
        if (at <= 0) return "•••";
        return $"{email[0]}•••{email[at..]}";
    }
}
