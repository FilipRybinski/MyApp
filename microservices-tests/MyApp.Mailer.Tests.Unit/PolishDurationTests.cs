using Mailer.Infrastructure.Mailbox.Rendering;

namespace MyApp.Mailer.Tests.Unit;

public class PolishDurationTests
{
    [Theory]
    [InlineData(1, "1 minutę")]
    [InlineData(2, "2 minuty")]
    [InlineData(5, "5 minut")]
    [InlineData(12, "12 minut")]
    [InlineData(22, "22 minuty")]
    [InlineData(30, "30 minut")]
    [InlineData(60, "60 minut")]
    [InlineData(90, "90 minut")]
    [InlineData(120, "2 godziny")]
    [InlineData(5 * 60, "5 godzin")]
    [InlineData(24 * 60, "24 godziny")]
    [InlineData(48 * 60, "2 dni")]
    [InlineData(7 * 24 * 60, "7 dni")]
    public void Formats_durations_in_polish(int minutes, string expected) =>
        Assert.Equal(expected, PolishDuration.Format(TimeSpan.FromMinutes(minutes)));

    [Fact]
    public void Rounds_seconds_to_at_least_one_minute() =>
        Assert.Equal("1 minutę", PolishDuration.Format(TimeSpan.FromSeconds(10)));
}

public class EnglishDurationTests
{
    [Theory]
    [InlineData(1, "1 minute")]
    [InlineData(60, "60 minutes")]
    [InlineData(120, "2 hours")]
    [InlineData(24 * 60, "24 hours")]
    [InlineData(3 * 24 * 60, "3 days")]
    public void Formats_like_the_polish_version(int minutes, string expected) =>
        Assert.Equal(expected, EnglishDuration.Format(TimeSpan.FromMinutes(minutes)));
}
