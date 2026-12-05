using FluentValidation;
using Notification.Application.Requests;
using Notification.Contracts;
using Notification.Core.Resources;

namespace Notification.Application.Validators;

internal sealed class CreateAnnouncementRequestValidator : AbstractValidator<CreateAnnouncementRequest>
{
    public CreateAnnouncementRequestValidator()
    {
        RuleFor(r => r.Type)
            .Must(t => t?.Trim().ToLowerInvariant() is "update" or "admin")
            .WithErrorCode(ValidationCodes.InvalidType)
            .WithMessage(_ => NotificationMessages.InvalidAnnouncementType);
        RuleFor(r => r.Title).NotificationTitle();
        RuleFor(r => r.Text).NotificationText();
        RuleFor(r => r.Link).NotificationLink();
        RuleFor(r => r.ExpiresAt).FutureExpiry();
    }
}

internal sealed class SendDirectNotificationRequestValidator : AbstractValidator<SendDirectNotificationRequest>
{
    public SendDirectNotificationRequestValidator()
    {
        RuleFor(r => r.RecipientId).NotEmpty();
        RuleFor(r => r.Title).NotificationTitle();
        RuleFor(r => r.Text).NotificationText();
        RuleFor(r => r.Link).NotificationLink();
    }
}

internal sealed class SendMessageRequestValidator : AbstractValidator<SendMessageRequest>
{
    public SendMessageRequestValidator()
    {
        RuleFor(r => r.RecipientId).NotEmpty();
        RuleFor(r => r.Text).NotificationText();
    }
}

internal sealed class RestoreNotificationsRequestValidator : AbstractValidator<RestoreNotificationsRequest>
{
    public const int MaxIds = 500;

    public RestoreNotificationsRequestValidator()
    {
        RuleFor(r => r.Ids).NotEmpty().Must(ids => ids is null || ids.Count <= MaxIds)
            .WithErrorCode(ValidationCodes.TooManyItems)
            .WithMessage(_ => string.Format(NotificationMessages.TooManyIds, MaxIds));
        RuleForEach(r => r.Ids).NotEmpty();
    }
}

// RabbitMQ commands from other services are checked by the same rules; an invalid one ends in the _error queue.

internal sealed class PublishAnnouncementValidator : AbstractValidator<PublishAnnouncement>
{
    public PublishAnnouncementValidator()
    {
        RuleFor(r => r.Id).NotEmpty();
        RuleFor(r => r.Type).IsInEnum();
        RuleFor(r => r.Title).NotificationTitle();
        RuleFor(r => r.Text).NotificationText();
        RuleFor(r => r.Link).NotificationLink();
    }
}

internal sealed class SendUserNotificationValidator : AbstractValidator<SendUserNotification>
{
    public SendUserNotificationValidator()
    {
        RuleFor(r => r.Id).NotEmpty();
        RuleFor(r => r.RecipientId).NotEmpty();
        RuleFor(r => r.Title).NotificationTitle();
        RuleFor(r => r.Text).NotificationText();
        RuleFor(r => r.Link).NotificationLink();
    }
}
