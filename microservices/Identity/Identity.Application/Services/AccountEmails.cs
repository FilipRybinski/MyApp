using ActionTokens.Contracts;
using Identity.Application.Messages;
using Identity.Core.Configuration;
using Identity.Core.Repositories;
using Mailer.Contracts;
using Microsoft.Extensions.Options;

namespace Identity.Application.Services;

/// <summary>What happened to a <see cref="SendAccountEmail"/> request.</summary>
public enum AccountEmailOutcome
{
    /// <summary>Token issued and the e-mail handed to Mailer (through the outbox).</summary>
    Sent,

    /// <summary>The account was deleted in the meantime.</summary>
    UserGone,

    /// <summary>A confirmation e-mail for an address that is already confirmed.</summary>
    NotNeeded,

    /// <summary>Another request got a token too recently (cooldown); its e-mail is the one that counts.</summary>
    Throttled,
}

/// <summary>
/// Sends an account e-mail in the background: issues the action token and publishes the e-mail for Mailer.
/// Runs in a queue consumer, so a failure of ActionTokens or RabbitMQ is retried there; issuing with the
/// message id lets a retry replace the token of the failed attempt instead of hitting the cooldown.
/// </summary>
public interface IAccountEmails
{
    Task<AccountEmailOutcome> SendAsync(SendAccountEmail message, CancellationToken cancellationToken);
}

internal sealed class AccountEmails(
    IUserIdentityRepository users,
    IActionTokensClient actionTokens,
    IMessagePublisher publisher,
    IOptions<AccountLinksConfiguration> links) : IAccountEmails
{
    public async Task<AccountEmailOutcome> SendAsync(SendAccountEmail message, CancellationToken cancellationToken)
    {
        var recipient = await users.GetEmailRecipientAsync(message.UserId, cancellationToken);
        if (recipient is null) return AccountEmailOutcome.UserGone;
        if (message.Kind == AccountEmailKind.Confirmation && recipient.IsEmailConfirmed) return AccountEmailOutcome.NotNeeded;

        var purpose = message.Kind switch
        {
            AccountEmailKind.Confirmation => ActionTokenPurpose.EmailConfirmation,
            AccountEmailKind.PasswordReset => ActionTokenPurpose.PasswordReset,
            _ => throw new ArgumentOutOfRangeException(nameof(message), message.Kind, "Unknown account e-mail kind"),
        };

        var token = await actionTokens.IssueAsync(purpose, recipient.Id, message.Id, cancellationToken);
        if (token is null) return AccountEmailOutcome.Throttled;

        // Published with its concrete type (MassTransit routes by type). The e-mail id is the request id,
        // so Mailer sees a retried publish as the same e-mail.
        if (message.Kind == AccountEmailKind.Confirmation)
        {
            await publisher.PublishAsync(
                new ConfirmationEmail(
                    message.Id,
                    recipient.Email,
                    recipient.Name,
                    BuildLink(links.Value.ConfirmEmailUrl, token.Token),
                    token.Lifetime,
                    Language: recipient.Language),
                cancellationToken);
        }
        else
        {
            await publisher.PublishAsync(
                new ResetPasswordEmail(
                    message.Id,
                    recipient.Email,
                    recipient.Name,
                    BuildLink(links.Value.ResetPasswordUrl, token.Token),
                    token.Lifetime,
                    Language: recipient.Language),
                cancellationToken);
        }

        return AccountEmailOutcome.Sent;
    }

    internal static string BuildLink(string pageUrl, string token)
    {
        var separator = pageUrl.Contains('?') ? '&' : '?';
        return $"{pageUrl}{separator}token={Uri.EscapeDataString(token)}";
    }
}
