namespace Notification.Core.Configuration;

/// <summary>Section <c>NotificationConfiguration</c> in appsettings.</summary>
public sealed class NotificationConfiguration
{
    /// <summary>How many notifications <c>GET /Notification/public</c> returns.</summary>
    public int PublicFeedSize { get; set; } = 20;

    /// <summary>Lifetime of <c>GET /Notification/public</c> in browsers and the gateway cache.</summary>
    public TimeSpan PublicFeedMaxAge { get; set; } = TimeSpan.FromSeconds(60);

    public int DefaultPageSize { get; set; } = 20;
    public int MaxPageSize { get; set; } = 50;

    /// <summary>User-to-user messages one sender may send per hour.</summary>
    public int MessagesPerHour { get; set; } = 20;

    /// <summary>At most one notification e-mail per recipient in this time.</summary>
    public TimeSpan EmailInterval { get; set; } = TimeSpan.FromMinutes(15);

    /// <summary>Frontend address used for links in e-mails, e.g. <c>https://fr-tech.pl</c>.</summary>
    public string FrontendBaseUrl { get; set; } = string.Empty;

    /// <summary>App path where messages are read, used as the link of user messages and in e-mails.</summary>
    public string MessagesPath { get; set; } = "/app/messages";

    /// <summary>App path of the preferences view; linked in e-mails when Identity cannot make an unsubscribe link.</summary>
    public string SettingsPath { get; set; } = "/app/preferences";

    /// <summary>Deleted personal notifications are removed for good after this time.</summary>
    public TimeSpan DeletedRetention { get; set; } = TimeSpan.FromDays(30);

    /// <summary>How often the cleanup runs.</summary>
    public TimeSpan CleanupInterval { get; set; } = TimeSpan.FromHours(6);
}
