using Notification.Core.DTO;

namespace Notification.Application.Events;

// Internal events of the Notification service. They go through RabbitMQ to every running instance,
// and each instance pushes them to its own SignalR connections (scale-out without a sticky backplane).

/// <summary>
/// A notification was created. <see cref="RecipientId"/> null = public (everybody, guests too).
/// Carries the language-neutral view; each instance maps it once per language for its connections.
/// </summary>
public sealed record NotificationPublished(NotificationView Notification, Guid? RecipientId);

/// <summary>A user changed read/deleted state; the user's other connections get the new state and counter.</summary>
public sealed record NotificationStateChanged(Guid UserId, NotificationStateChangedDto Change);

public static class NotificationStateActions
{
    public const string Read = "read";
    public const string ReadAll = "read-all";
    public const string Deleted = "deleted";
    public const string Restored = "restored";
}
