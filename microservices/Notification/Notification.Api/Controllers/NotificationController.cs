using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Microsoft.Net.Http.Headers;
using Notification.Application.Commands;
using Notification.Application.Mapping;
using Notification.Application.Queries;
using Notification.Application.Requests;
using Notification.Core.Configuration;
using Notification.Core.DTO;
using Notification.Core.Enums;
using Shared.Core.Abstractions;
using Shared.Core.Policies;

namespace Notification.Api.Controllers;

/// <summary>
/// The notification bell (BACKEND-FR-TECH § 3). Live updates: SignalR hub <c>/Notification/hub</c>.
/// Everything except <c>GET public</c> is personal and must never be cached.
/// </summary>
[ApiController]
[Route("[controller]")]
[Authorize(Policy = AuthPolicies.External)]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class NotificationController(
    IQueryHandler<GetPublicNotifications, IReadOnlyList<NotificationDto>> getPublicHandler,
    IQueryHandler<GetNotifications, NotificationPageDto> getNotificationsHandler,
    IQueryHandler<GetUnreadCount, UnreadCountDto> getUnreadCountHandler,
    ICommandHandler<MarkAsRead> markAsReadHandler,
    ICommandHandler<MarkAllAsRead> markAllAsReadHandler,
    ICommandHandler<DeleteNotification> deleteHandler,
    IQueryHandler<DeleteAllNotifications, DeletedIdsDto> deleteAllHandler,
    IQueryHandler<RestoreNotifications, RestoredIdsDto> restoreHandler,
    IQueryHandler<CreateAnnouncement, NotificationDto?> createAnnouncementHandler,
    IQueryHandler<SendDirectNotification, NotificationDto?> sendDirectHandler,
    IQueryHandler<SendMessage, NotificationDto> sendMessageHandler,
    IOptions<NotificationConfiguration> options) : ControllerBase
{
    /// <summary>Public notifications for guests; shared cache (browser and gateway) for a minute.</summary>
    [AllowAnonymous]
    [HttpGet("public")]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.Any, NoStore = false)]
    public async Task<ActionResult<IReadOnlyList<NotificationDto>>> GetPublic(CancellationToken cancellationToken)
    {
        var result = await getPublicHandler.HandleAsync(new GetPublicNotifications(), cancellationToken);
        Response.Headers[HeaderNames.CacheControl] =
            $"public, max-age={(int)options.Value.PublicFeedMaxAge.TotalSeconds}";
        return Ok(result);
    }

    /// <summary>Public and personal notifications of the signed-in user, newest first.</summary>
    /// <param name="filter">all | updates | messages</param>
    /// <param name="cursor"><c>nextCursor</c> of the previous page.</param>
    /// <param name="limit">Page size (default 20, at most 50).</param>
    [HttpGet]
    public async Task<ActionResult<NotificationPageDto>> Get(
        [FromQuery] string? filter, [FromQuery] string? cursor, [FromQuery] int? limit,
        CancellationToken cancellationToken) =>
        Ok(await getNotificationsHandler.HandleAsync(
            new GetNotifications(UserId, ParseFilter(filter), cursor, limit), cancellationToken));

    [HttpGet("unread-count")]
    public async Task<ActionResult<UnreadCountDto>> GetUnreadCount(CancellationToken cancellationToken) =>
        Ok(await getUnreadCountHandler.HandleAsync(new GetUnreadCount(UserId), cancellationToken));

    [HttpPost("{id:guid}/read")]
    public async Task<ActionResult> MarkAsRead(Guid id, CancellationToken cancellationToken)
    {
        await markAsReadHandler.HandleAsync(new MarkAsRead(UserId, id), cancellationToken);
        return NoContent();
    }

    /// <param name="filter">all | updates | messages: the tab the user is on.</param>
    [HttpPost("read-all")]
    public async Task<ActionResult> MarkAllAsRead([FromQuery] string? filter, CancellationToken cancellationToken)
    {
        await markAllAsReadHandler.HandleAsync(new MarkAllAsRead(UserId, ParseFilter(filter)), cancellationToken);
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await deleteHandler.HandleAsync(new DeleteNotification(UserId, id), cancellationToken);
        return NoContent();
    }

    /// <param name="filter">all | updates | messages: the tab the user is on.</param>
    [HttpDelete]
    public async Task<ActionResult<DeletedIdsDto>> DeleteAll([FromQuery] string? filter, CancellationToken cancellationToken) =>
        Ok(await deleteAllHandler.HandleAsync(new DeleteAllNotifications(UserId, ParseFilter(filter)), cancellationToken));

    /// <summary>"Cofnij": brings back notifications returned by the delete calls.</summary>
    [HttpPost("restore")]
    public async Task<ActionResult<RestoredIdsDto>> Restore(RestoreNotificationsRequest request,
        CancellationToken cancellationToken) =>
        Ok(await restoreHandler.HandleAsync(new RestoreNotifications(UserId, request.Ids), cancellationToken));

    /// <summary>Public notification for everybody (admin).</summary>
    [Authorize(Policy = AuthPolicies.Admin)]
    [HttpPost("announcements")]
    public async Task<ActionResult<NotificationDto>> CreateAnnouncement(CreateAnnouncementRequest request,
        CancellationToken cancellationToken)
    {
        var type = request.Type.Trim().Equals("update", StringComparison.OrdinalIgnoreCase)
            ? NotificationType.Update
            : NotificationType.Admin;
        var result = await createAnnouncementHandler.HandleAsync(
            new CreateAnnouncement(type, request.Title, request.Text, request.Link, request.ExpiresAt, UserId),
            cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    /// <summary>Personal notification from the administrator to one user (admin).</summary>
    [Authorize(Policy = AuthPolicies.Admin)]
    [HttpPost("direct")]
    public async Task<ActionResult<NotificationDto>> SendDirect(SendDirectNotificationRequest request,
        CancellationToken cancellationToken)
    {
        var result = await sendDirectHandler.HandleAsync(
            new SendDirectNotification(request.RecipientId, request.Title, request.Text, request.Link, request.SendEmail, UserId),
            cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    /// <summary>Message to another user; at most 20 per hour (429 <c>TOO_MANY_ATTEMPTS</c> with <c>Retry-After</c>).</summary>
    [HttpPost("messages")]
    public async Task<ActionResult<NotificationDto>> SendMessage(SendMessageRequest request,
        CancellationToken cancellationToken)
    {
        var result = await sendMessageHandler.HandleAsync(
            new SendMessage(UserId, request.RecipientId, request.Text), cancellationToken);
        return StatusCode(StatusCodes.Status201Created, result);
    }

    /// <summary>The policy has authenticated the session cookie, so the id claim is there.</summary>
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
                                      ?? throw new InvalidOperationException("Missing user id claim."));

    private static NotificationFilter ParseFilter(string? filter) =>
        NotificationMapping.ParseFilter(filter) ?? throw new Notification.Core.Exceptions.InvalidFilterException(filter!);
}
