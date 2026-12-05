using Notification.Application.Mapping;
using Notification.Core.Entities;
using Notification.Core.Enums;
using Shared.Core.Localization;

namespace MyApp.Notification.Tests.Unit;

public class NotificationItemTests
{
    private static readonly DateTime Now = new(2026, 12, 5, 10, 40, 0, DateTimeKind.Utc);

    [Theory]
    [InlineData("Anna", "Kowalska", "Anna K.", "AK")]
    [InlineData(" anna ", " kowalska ", "anna K.", "AK")]
    [InlineData("Jan", "", "Jan", "J")]
    public void Sender_name_and_initials(string first, string last, string name, string initials)
    {
        Assert.Equal(name, NotificationItem.FormatSenderName(first, last));
        Assert.Equal(initials, NotificationItem.FormatInitials(first, last));
    }

    [Fact]
    public void Message_gets_generated_title_and_sender()
    {
        var recipient = Guid.CreateVersion7();
        var sender = Guid.CreateVersion7();

        using var _ = LanguageScope.Use("pl");
        var dto = NotificationItem.CreateMessage(recipient, sender, "Anna", "Kowalska", "  Cześć  ", "/app/messages", Now).ToDto();

        Assert.Equal("user", dto.Type);
        Assert.Equal("user", dto.Audience);
        Assert.Equal("Wiadomość", dto.Label);
        Assert.Equal("Anna K. wysłał(a) Ci wiadomość", dto.Title);
        Assert.Equal("Cześć", dto.Text);
        Assert.Equal(new(sender, "Anna K.", "AK"), dto.Sender);
        Assert.False(dto.Read);
    }

    [Fact]
    public void Admin_notifications_hide_the_sender()
    {
        using var _ = LanguageScope.Use("pl");
        var dto = NotificationItem.CreateDirect(Guid.CreateVersion7(), "Tytuł", "Treść", null, Guid.CreateVersion7(), Now).ToDto();

        Assert.Equal("admin", dto.Type);
        Assert.Equal("Administrator", dto.Label);
        Assert.Null(dto.Sender);
    }

    [Fact]
    public void Announcement_is_public_and_cannot_be_a_user_message()
    {
        using var _ = LanguageScope.Use("pl");
        var dto = NotificationItem.CreateAnnouncement(NotificationType.Update, "Nowa wersja", "Opis", " ", null, null, Now).ToDto();

        Assert.Equal("public", dto.Audience);
        Assert.Equal("Aktualizacja", dto.Label);
        Assert.Null(dto.Link);
        Assert.Throws<ArgumentException>(() =>
            NotificationItem.CreateAnnouncement(NotificationType.User, "x", "y", null, null, null, Now));
    }

    [Fact]
    public void Label_and_generated_title_follow_the_language()
    {
        var item = NotificationItem.CreateMessage(Guid.CreateVersion7(), Guid.CreateVersion7(), "Anna", "Kowalska", "Hi", null, Now);
        var announcement = NotificationItem.CreateAnnouncement(NotificationType.Update, "Wersja 2.0", "Opis", null, null, null, Now);

        using (LanguageScope.Use("en"))
        {
            Assert.Equal("Message", item.ToDto().Label);
            Assert.Equal("Anna K. sent you a message", item.ToDto().Title);
            Assert.Equal("Update", announcement.ToDto().Label);
            // Titles written by people are not translated.
            Assert.Equal("Wersja 2.0", announcement.ToDto().Title);
        }

        using (LanguageScope.Use("pl-PL"))
        {
            Assert.Equal("Anna K. wysłał(a) Ci wiadomość", item.ToDto().Title);
        }
    }

    [Fact]
    public void Created_at_is_returned_as_utc()
    {
        var unspecified = DateTime.SpecifyKind(Now, DateTimeKind.Unspecified);
        Assert.Equal(DateTimeKind.Utc, NotificationMapping.AsUtc(unspecified).Kind);
    }

    [Theory]
    [InlineData(null, NotificationFilter.All)]
    [InlineData("ALL", NotificationFilter.All)]
    [InlineData("updates", NotificationFilter.Updates)]
    [InlineData(" Messages ", NotificationFilter.Messages)]
    [InlineData("foo", null)]
    public void Filter_parsing(string? value, NotificationFilter? expected) =>
        Assert.Equal(expected, NotificationMapping.ParseFilter(value));
}
