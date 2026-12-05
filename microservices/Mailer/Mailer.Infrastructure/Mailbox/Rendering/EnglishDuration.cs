namespace Mailer.Infrastructure.Mailbox.Rendering;

/// <summary>Durations in English, rounded like <see cref="PolishDuration"/>: "1 minute", "60 minutes", "24 hours", "3 days".</summary>
internal static class EnglishDuration
{
    public static string Format(TimeSpan duration)
    {
        var totalMinutes = (int)Math.Round(duration.TotalMinutes);
        if (totalMinutes < 1) totalMinutes = 1;

        if (totalMinutes % (24 * 60) == 0 && totalMinutes >= 2 * 24 * 60)
        {
            return Unit(totalMinutes / (24 * 60), "day");
        }

        if (totalMinutes % 60 == 0 && totalMinutes > 60)
        {
            return Unit(totalMinutes / 60, "hour");
        }

        return Unit(totalMinutes, "minute");
    }

    private static string Unit(int n, string unit) => n == 1 ? $"1 {unit}" : $"{n} {unit}s";
}
