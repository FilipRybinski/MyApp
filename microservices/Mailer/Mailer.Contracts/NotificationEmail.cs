using Shared.Core.Abstractions;

namespace Mailer.Contracts;

/// <summary>Asks Mailer to send a notification (template notification). Published on RabbitMQ by Notification.</summary>
/// <param name="Id">Id of the message, for idempotency and logs.</param>
/// <param name="Email">Recipient.</param>
/// <param name="Name">First name used in the greeting.</param>
/// <param name="NotificationLabel">Small label, e.g. "Nowa wiadomość", "Aktualizacja".</param>
/// <param name="NotificationTitle">Heading; also used in the subject ("{title} – FR-TECH").</param>
/// <param name="NotificationText">Body text.</param>
/// <param name="CtaUrl">Button link.</param>
/// <param name="CtaLabel">Button text.</param>
/// <param name="Preheader">Inbox preview text (~90 characters); null uses <paramref name="NotificationText"/>.</param>
/// <param name="Message">Optional quoted message from a user or administrator (escaped in the e-mail).</param>
/// <param name="SenderName">Author of <paramref name="Message"/>.</param>
/// <param name="SenderInitials">Initials shown in the avatar.</param>
/// <param name="SentAt">When <paramref name="Message"/> was sent, in UTC.</param>
/// <param name="UnsubscribeUrl">Link to the notification settings; notification e-mails should always have it.</param>
/// <param name="Language">Language of the e-mail: <c>pl</c> or <c>en</c> (the recipient's preference); anything else falls back to Polish.</param>
public sealed record NotificationEmail(
    Guid Id,
    string Email,
    string Name,
    string NotificationLabel,
    string NotificationTitle,
    string NotificationText,
    string CtaUrl,
    string CtaLabel,
    string? Preheader = null,
    string? Message = null,
    string? SenderName = null,
    string? SenderInitials = null,
    DateTime? SentAt = null,
    string? UnsubscribeUrl = null,
    string Language = "pl") : ICommand;
