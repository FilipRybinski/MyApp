using Notification.Application.Mapping;
using Notification.Core.Exceptions;

namespace MyApp.Notification.Tests.Unit;

public class CursorTests
{
    [Fact]
    public void Round_trip()
    {
        var createdAt = new DateTime(2026, 12, 5, 10, 40, 12, 345, DateTimeKind.Utc).AddTicks(6780);
        Assert.Equal(createdAt, Cursor.Decode(Cursor.Encode(createdAt)));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    public void Empty_cursor_means_first_page(string? cursor) => Assert.Null(Cursor.Decode(cursor));

    [Theory]
    [InlineData("%%%")]
    [InlineData("YWJj")] // "abc"
    [InlineData("LTE")] // "-1"
    public void Garbage_is_rejected(string cursor) => Assert.Throws<InvalidCursorException>(() => Cursor.Decode(cursor));
}
