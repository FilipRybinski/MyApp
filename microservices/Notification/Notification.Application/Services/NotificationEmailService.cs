using Mailer.Contracts;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Notification.Application.Abstractions;
using Notification.Application.Mapping;
using Notification.Core.Configuration;
using Notification.Core.DTO;
using Notification.Core.Repositories;
using Notification.Core.Resources;
using Shared.Core.Localization;

namespace Notification.Application.Services;

/// <summary>
/// E-mail about a personal notification (template <c>notification</c> in Mailer), sent through RabbitMQ.
/// Only when the recipient allows it, and at most once per <see cref="NotificationConfiguration.EmailInterval"/>:
/// later notifications in that time are only in the app.
/// </summary>
public sealed class NotificationEmailService(
    INotificationRepository repository,
    IIntegrationEventPublisher publisher,
    IUserDirectory userDirectory,
    IOptions<NotificationConfiguration> options,
    TimeProvider timeProvider,
    ILogger<NotificationEmailService> logger)
{
    public async Task TrySendAsync(DirectoryUser recipient, NotificationView view, string? message,
        CancellationToken cancellationToken)
    {
        if (!recipient.EmailNotifications)
        {
            return;
        }

        var configuration = options.Value;
        if (string.IsNullOrWhiteSpace(configuration.FrontendBaseUrl))
        {
            logger.LogWarning("NotificationConfiguration.FrontendBaseUrl is not set, notification e-mails are disabled");
            return;
        }

        try
        {
            var now = timeProvider.GetUtcNow().UtcDateTime;
            if (!await repository.TryClaimEmailSlotAsync(recipient.Id, now, configuration.EmailInterval, cancellationToken))
            {
                logger.LogDebug("Notification e-mail to {UserId} throttled", recipient.Id);
                return;
            }

            // Label, generated title and button in the recipient's language, not the sender's.
            var language = SupportedLanguages.Normalize(recipient.Language);
            NotificationDto notification;
            string ctaLabel;
            using (LanguageScope.Use(language))
            {
                notification = view.ToDto();
                ctaLabel = notification.Sender is null ? NotificationMessages.Email_ViewNotification : NotificationMessages.Email_Reply;
            }

            // A one-click link that works without signing in; the settings page is the fallback
            // when Identity cannot make one (the e-mail still goes out).
            var unsubscribeUrl = await TryCreateUnsubscribeUrlAsync(recipient.Id, cancellationToken)
                                 ?? AppUrl(configuration, configuration.SettingsPath);

            await publisher.PublishAsync(new NotificationEmail(
                notification.Id,
                recipient.Email,
                recipient.Name,
                notification.Label,
                notification.Title,
                notification.Text,
                CtaUrl(configuration, notification.Link),
                ctaLabel,
                Preheader: notification.Title,
                Message: message,
                SenderName: notification.Sender?.Name,
                SenderInitials: notification.Sender?.Initials,
                SentAt: notification.CreatedAt,
                UnsubscribeUrl: unsubscribeUrl,
                Language: language), cancellationToken);
            await repository.SaveChangesAsync(cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            // The notification itself is saved and pushed; a failed e-mail must not fail the request.
            logger.LogError(exception, "Notification e-mail for {NotificationId} could not be queued", view.Id);
        }
    }

    private async Task<string?> TryCreateUnsubscribeUrlAsync(Guid userId, CancellationToken cancellationToken)
    {
        try
        {
            return await userDirectory.CreateUnsubscribeUrlAsync(userId, cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            logger.LogWarning(exception, "Unsubscribe link for {UserId} could not be created, linking the settings page", userId);
            return null;
        }
    }

    private static string CtaUrl(NotificationConfiguration configuration, string? link)
    {
        if (link is not null && Uri.TryCreate(link, UriKind.Absolute, out var absolute))
        {
            return absolute.ToString();
        }

        return AppUrl(configuration, link ?? configuration.MessagesPath);
    }

    private static string AppUrl(NotificationConfiguration configuration, string path) =>
        configuration.FrontendBaseUrl.TrimEnd('/') + "/" + path.TrimStart('/');
}
