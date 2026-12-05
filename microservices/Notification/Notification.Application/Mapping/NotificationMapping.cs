using System.Globalization;
using Notification.Core.DTO;
using Notification.Core.Entities;
using Notification.Core.Enums;
using Notification.Core.Resources;

namespace Notification.Application.Mapping;

/// <summary>
/// Maps to the API shape. Label and the generated title of user messages are in the current UI culture
/// (the request language, or the language set with <c>LanguageScope</c> for pushes and e-mails).
/// </summary>
public static class NotificationMapping
{
    public static NotificationDto ToDto(this NotificationView view) => new(
        view.Id,
        ToApi(view.Type),
        ToApi(view.Audience),
        Label(view.Type),
        Title(view),
        view.Text,
        AsUtc(view.CreatedAt),
        view.Read,
        // Only user messages show the author; admin and system notifications show the megaphone icon.
        view is { Type: NotificationType.User, SenderId: { } senderId }
            ? new NotificationSenderDto(senderId, view.SenderName ?? string.Empty, view.SenderInitials ?? string.Empty)
            : null,
        view.Link);

    public static NotificationDto ToDto(this NotificationItem item) => item.ToView().ToDto();

    public static NotificationView ToView(this NotificationItem item) => new(
        item.Id, item.Type, item.Audience, item.Title, item.Text, item.Link, item.CreatedAt, false,
        item.SenderId, item.SenderName, item.SenderInitials);

    public static string Label(NotificationType type) => type switch
    {
        NotificationType.Update => NotificationMessages.Label_Update,
        NotificationType.Admin => NotificationMessages.Label_Admin,
        NotificationType.User => NotificationMessages.Label_User,
        _ => throw new ArgumentOutOfRangeException(nameof(type), type, null)
    };

    /// <summary>User messages get the title in the reader's language; other titles are shown as their authors wrote them.</summary>
    private static string Title(NotificationView view) =>
        view is { Type: NotificationType.User, SenderName: { Length: > 0 } senderName }
            ? string.Format(CultureInfo.CurrentUICulture, NotificationMessages.MessageTitle, senderName)
            : view.Title;

    public static string ToApi(NotificationType type) => type switch
    {
        NotificationType.Update => "update",
        NotificationType.Admin => "admin",
        NotificationType.User => "user",
        _ => throw new ArgumentOutOfRangeException(nameof(type), type, null)
    };

    public static string ToApi(NotificationAudience audience) => audience == NotificationAudience.Public ? "public" : "user";

    /// <summary>"all" | "updates" | "messages" (case-insensitive); anything else is null.</summary>
    public static NotificationFilter? ParseFilter(string? value) => value?.Trim().ToLowerInvariant() switch
    {
        null or "" or "all" => NotificationFilter.All,
        "updates" => NotificationFilter.Updates,
        "messages" => NotificationFilter.Messages,
        _ => null
    };

    /// <summary>Postgres returns timestamps without a kind; they are stored in UTC.</summary>
    public static DateTime AsUtc(DateTime value) =>
        value.Kind == DateTimeKind.Utc ? value : DateTime.SpecifyKind(value, DateTimeKind.Utc);
}
