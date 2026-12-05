namespace Notification.Contracts;

public enum AnnouncementType
{
    /// <summary>Application update ("Aktualizacja", filter "Aktualizacje").</summary>
    Update = 0,

    /// <summary>Announcement from the administrator ("Administrator", filter "Wiadomości").</summary>
    Admin = 1
}
