namespace Notification.Application.Abstractions;

/// <summary>Users as Identity knows them (internal API).</summary>
public interface IUserDirectory
{
    /// <summary>Null when the user does not exist.</summary>
    Task<DirectoryUser?> FindAsync(Guid id, CancellationToken cancellationToken);

    /// <summary>Link that turns off the user's e-mail notifications without signing in; null when the user does not exist.</summary>
    Task<string?> CreateUnsubscribeUrlAsync(Guid id, CancellationToken cancellationToken);
}

/// <param name="Language">Preferred language, <c>pl</c> or <c>en</c>; chooses the language of e-mails.</param>
public sealed record DirectoryUser(Guid Id, string Email, string Name, string Surname, bool EmailNotifications, string Language = "pl");
