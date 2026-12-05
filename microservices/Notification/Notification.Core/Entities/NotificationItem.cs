using Notification.Core.Enums;

namespace Notification.Core.Entities;

/// <summary>
/// One notification. A public one exists once for all users; read/deleted is kept per user
/// in <see cref="NotificationState"/>. (Not named <c>Notification</c>: that is the root namespace.)
/// </summary>
public sealed class NotificationItem
{
    public const int TitleMaxLength = 120;
    public const int TextMaxLength = 1000;
    public const int LinkMaxLength = 2048;
    public const int SenderNameMaxLength = 64;
    public const int SenderInitialsMaxLength = 4;

    private NotificationItem()
    {
    }

    private NotificationItem(
        Guid id,
        NotificationType type,
        NotificationAudience audience,
        Guid? recipientId,
        Guid? senderId,
        string? senderName,
        string? senderInitials,
        string title,
        string text,
        string? link,
        DateTime createdAt,
        DateTime? expiresAt)
    {
        Id = id;
        Type = type;
        Audience = audience;
        RecipientId = recipientId;
        SenderId = senderId;
        SenderName = senderName;
        SenderInitials = senderInitials;
        Title = title.Trim();
        Text = text.Trim();
        Link = string.IsNullOrWhiteSpace(link) ? null : link.Trim();
        CreatedAt = createdAt;
        ExpiresAt = expiresAt;
    }

    public Guid Id { get; private set; }
    public NotificationType Type { get; private set; }
    public NotificationAudience Audience { get; private set; }

    /// <summary>Set only for <see cref="NotificationAudience.User"/>.</summary>
    public Guid? RecipientId { get; private set; }

    /// <summary>Author: the user for <see cref="NotificationType.User"/>, the admin for admin notifications, null for the system.</summary>
    public Guid? SenderId { get; private set; }

    /// <summary>"Anna K.", stored with the message so the list needs no call to Identity.</summary>
    public string? SenderName { get; private set; }

    public string? SenderInitials { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string Text { get; private set; } = string.Empty;
    public string? Link { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? ExpiresAt { get; private set; }

    public ICollection<NotificationState> States { get; private set; } = new List<NotificationState>();

    /// <summary>Public notification: an application update or an announcement.</summary>
    public static NotificationItem CreateAnnouncement(
        NotificationType type, string title, string text, string? link, DateTime? expiresAt, Guid? createdBy,
        DateTime now, Guid? id = null)
    {
        if (type == NotificationType.User)
        {
            throw new ArgumentException("A user message cannot be public.", nameof(type));
        }

        return new NotificationItem(id ?? Guid.CreateVersion7(), type, NotificationAudience.Public, null, createdBy,
            null, null, title, text, link, now, expiresAt);
    }

    /// <summary>Personal notification from the administrator or the system (type <c>admin</c>).</summary>
    public static NotificationItem CreateDirect(
        Guid recipientId, string title, string text, string? link, Guid? senderId, DateTime now, Guid? id = null) =>
        new(id ?? Guid.CreateVersion7(), NotificationType.Admin, NotificationAudience.User, recipientId, senderId,
            null, null, title, text, link, now, null);

    /// <summary>Message from one user to another; the title is generated from the sender's name.</summary>
    public static NotificationItem CreateMessage(
        Guid recipientId, Guid senderId, string senderFirstName, string senderLastName, string text, string? link,
        DateTime now)
    {
        var name = FormatSenderName(senderFirstName, senderLastName);
        return new NotificationItem(Guid.CreateVersion7(), NotificationType.User, NotificationAudience.User,
            recipientId, senderId, name, FormatInitials(senderFirstName, senderLastName),
            $"{name} wysłał(a) Ci wiadomość", text, link, now, null);
    }

    /// <summary>"Anna" + "Kowalska" → "Anna K."</summary>
    public static string FormatSenderName(string firstName, string lastName)
    {
        var first = firstName.Trim();
        var last = lastName.Trim();
        var name = last.Length == 0 ? first : $"{first} {char.ToUpperInvariant(last[0])}.";
        return name.Length > SenderNameMaxLength ? name[..SenderNameMaxLength] : name;
    }

    /// <summary>"Anna" + "Kowalska" → "AK"</summary>
    public static string FormatInitials(string firstName, string lastName)
    {
        var first = firstName.Trim();
        var last = lastName.Trim();
        return string.Concat(
            first.Length > 0 ? char.ToUpperInvariant(first[0]).ToString() : string.Empty,
            last.Length > 0 ? char.ToUpperInvariant(last[0]).ToString() : string.Empty);
    }
}
