namespace Mailer.Infrastructure.Mailbox.Rendering;

/// <summary>
/// Durations in Polish, in the accusative used after "ważny przez": "1 minutę", "60 minut",
/// "24 godziny", "1 godzinę", "3 dni".
/// </summary>
internal static class PolishDuration
{
    public static string Format(TimeSpan duration)
    {
        var totalMinutes = (int)Math.Round(duration.TotalMinutes);
        if (totalMinutes < 1) totalMinutes = 1;

        // Whole days from 2 days up ("3 dni"); a day or less than two reads better in hours ("24 godziny").
        if (totalMinutes % (24 * 60) == 0 && totalMinutes >= 2 * 24 * 60)
        {
            var days = totalMinutes / (24 * 60);
            return $"{days} dni";
        }

        // Whole hours above an hour ("2 godziny", "24 godziny"); 60 minutes stays "60 minut", as in the design.
        if (totalMinutes % 60 == 0 && totalMinutes > 60)
        {
            var hours = totalMinutes / 60;
            return $"{hours} {Plural(hours, "godzinę", "godziny", "godzin")}";
        }

        return $"{totalMinutes} {Plural(totalMinutes, "minutę", "minuty", "minut")}";
    }

    // Polish plural: 1 → one; 2–4, 22–24, 32–34… (not 12–14) → few; the rest → many.
    private static string Plural(int n, string one, string few, string many)
    {
        if (n == 1) return one;
        var lastDigit = n % 10;
        var lastTwo = n % 100;
        return lastDigit is >= 2 and <= 4 && lastTwo is < 12 or > 14 ? few : many;
    }
}
