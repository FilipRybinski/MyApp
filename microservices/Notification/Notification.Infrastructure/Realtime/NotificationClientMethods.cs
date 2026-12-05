namespace Notification.Infrastructure.Realtime;

/// <summary>
/// Names of the client methods the hub calls, as the frontend registers them
/// (<c>connection.on('notificationCreated', ...)</c>). Payloads are camelCase JSON.
/// </summary>
public static class NotificationClientMethods
{
    /// <summary>Payload: <see cref="Core.DTO.NotificationDto"/>, a new notification for everybody or for this user.</summary>
    public const string NotificationCreated = "notificationCreated";

    /// <summary>
    /// Payload: <see cref="Core.DTO.NotificationStateChangedDto"/>, the user read, deleted or restored
    /// notifications on another connection.
    /// </summary>
    public const string NotificationStateChanged = "notificationStateChanged";
}
