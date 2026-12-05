using Notification.Application.Requests;
using Notification.Application.Validators;

namespace MyApp.Notification.Tests.Unit;

public class ValidatorTests
{
    private readonly CreateAnnouncementRequestValidator _announcement = new();
    private readonly SendMessageRequestValidator _message = new();

    [Theory]
    [InlineData(null)]
    [InlineData("/app/calendar")]
    [InlineData("https://fr-tech.pl/cv")]
    public void Safe_links_pass(string? link) =>
        Assert.True(_announcement.Validate(new CreateAnnouncementRequest("update", "Tytuł", "Treść", link, null)).IsValid);

    [Theory]
    [InlineData("javascript:alert(1)")]
    [InlineData("//evil.example")]
    [InlineData(@"/\evil.example")]
    [InlineData("http://fr-tech.pl")]
    [InlineData("data:text/html,x")]
    public void Unsafe_links_fail(string link) =>
        Assert.False(_announcement.Validate(new CreateAnnouncementRequest("admin", "Tytuł", "Treść", link, null)).IsValid);

    [Theory]
    [InlineData("user")]
    [InlineData("")]
    public void Announcement_type_must_be_update_or_admin(string type) =>
        Assert.False(_announcement.Validate(new CreateAnnouncementRequest(type, "Tytuł", "Treść", null, null)).IsValid);

    [Fact]
    public void Expiry_must_be_in_the_future() =>
        Assert.False(_announcement.Validate(
            new CreateAnnouncementRequest("update", "Tytuł", "Treść", null, DateTime.UtcNow.AddMinutes(-1))).IsValid);

    [Fact]
    public void Lengths_are_limited()
    {
        Assert.False(_announcement.Validate(new CreateAnnouncementRequest("update", new string('a', 121), "x", null, null)).IsValid);
        Assert.True(_message.Validate(new SendMessageRequest(Guid.CreateVersion7(), new string('a', 1000))).IsValid);
        Assert.False(_message.Validate(new SendMessageRequest(Guid.CreateVersion7(), new string('a', 1001))).IsValid);
        Assert.False(_message.Validate(new SendMessageRequest(Guid.CreateVersion7(), "   ")).IsValid);
        Assert.False(_message.Validate(new SendMessageRequest(Guid.Empty, "hej")).IsValid);
    }
}
