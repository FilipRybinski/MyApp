namespace Notification.Core.DTO;

/// <summary>One page of the list; pass <see cref="NextCursor"/> as <c>cursor</c> to get the next one (null = last page).</summary>
public sealed record NotificationPageDto(IReadOnlyList<NotificationDto> Items, string? NextCursor);

public sealed record UnreadCountDto(int Count);

public sealed record DeletedIdsDto(IReadOnlyList<Guid> DeletedIds);

public sealed record RestoredIdsDto(IReadOnlyList<Guid> RestoredIds);

/// <summary>
/// Pushed to the user's other tabs and devices after a change, so all of them show the same list and counter.
/// <c>action</c>: read | read-all | deleted | restored.
/// </summary>
public sealed record NotificationStateChangedDto(string Action, IReadOnlyList<Guid> Ids, int UnreadCount);
