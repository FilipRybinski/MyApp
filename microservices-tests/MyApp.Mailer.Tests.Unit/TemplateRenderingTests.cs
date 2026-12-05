using Mailer.Contracts;
using Mailer.Core.Configuration;
using Mailer.Infrastructure.Mailbox;
using Mailer.Infrastructure.Mailbox.Handlers;
using Mailer.Infrastructure.Mailbox.Rendering;
using Mailer.Infrastructure.Mailbox.Sending;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using MimeKit;

namespace MyApp.Mailer.Tests.Unit;

public class TemplateRenderingTests
{
    private readonly CapturingSender _sender = new();
    private readonly IEmailTemplateRenderer _renderer = new HandlebarsEmailTemplateRenderer(
        Options.Create(new EmailBrandingConfiguration { AppUrl = "https://fr-tech.pl" }),
        new FakeTimeProvider(new DateTimeOffset(2026, 12, 5, 12, 0, 0, TimeSpan.Zero)));

    private readonly IEmailComposer _composer = new EmailComposer(Options.Create(new MailboxConfiguration
    {
        SenderName = "FR-TECH", SenderAddress = "no-reply@fr-tech.pl",
    }));

    [Fact]
    public async Task Confirmation_email_follows_the_design_in_html_and_text()
    {
        const string url = "https://fr-tech.pl/confirm-email?token=abc&x=1";
        await new ConfirmationEmailMailboxHandler(_renderer, _composer, _sender).HandleAsync(
            new ConfirmationEmail(Guid.NewGuid(), "anna@example.com", "Anna", url, TimeSpan.FromHours(24)), default);

        var message = _sender.Sent.Single();
        Assert.Equal("Potwierdź swój adres e-mail – FR-TECH", message.Subject);
        Assert.Equal("no-reply@fr-tech.pl", message.From.Mailboxes.Single().Address);
        Assert.Equal("FR-TECH", message.From.Mailboxes.Single().Name);

        Assert.Contains("Cześć Anna,", message.HtmlBody);
        Assert.Contains("https://fr-tech.pl/confirm-email?token=abc&amp;x=1", message.HtmlBody);
        Assert.Contains("<strong>24 godziny</strong>", message.HtmlBody);
        Assert.Contains("© 2026 FR-TECH", message.HtmlBody);
        Assert.Contains(">fr-tech.pl</a>", message.HtmlBody);
        Assert.DoesNotContain("{{", message.HtmlBody);

        // Text part: links stay usable (no HTML escaping).
        Assert.Contains(url, message.TextBody);
        Assert.Contains("Link jest ważny przez 24 godziny.", message.TextBody);
        Assert.DoesNotContain("{{", message.TextBody);
    }

    [Fact]
    public async Task Reset_email_uses_its_subject_and_shows_request_info_only_when_given()
    {
        var handler = new ResetPasswordEmailMailboxHandler(_renderer, _composer, _sender);
        await handler.HandleAsync(new ResetPasswordEmail(Guid.NewGuid(), "anna@example.com", "Anna", "https://x/reset?token=t", TimeSpan.FromHours(1)), default);
        await handler.HandleAsync(new ResetPasswordEmail(Guid.NewGuid(), "anna@example.com", "Anna", "https://x/reset?token=t", TimeSpan.FromHours(1), "Chrome · Windows"), default);

        Assert.Equal("Reset hasła – FR-TECH", _sender.Sent[0].Subject);
        Assert.Contains("60 minut", _sender.Sent[0].HtmlBody);
        Assert.DoesNotContain("Chrome · Windows", _sender.Sent[0].HtmlBody);
        Assert.Contains("Chrome · Windows", _sender.Sent[1].HtmlBody);
    }

    [Fact]
    public async Task User_content_is_escaped_in_html()
    {
        await new NotificationEmailMailboxHandler(_renderer, _composer, _sender).HandleAsync(
            new NotificationEmail(Guid.NewGuid(), "anna@example.com", "<b>Anna</b>", "Nowa wiadomość", "Masz wiadomość",
                "Treść", "https://fr-tech.pl/app", "Otwórz", Message: "<script>alert(1)</script>", SenderName: "Jan",
                SenderInitials: "J", SentAt: new DateTime(2026, 12, 5, 13, 3, 0, DateTimeKind.Utc), UnsubscribeUrl: "https://fr-tech.pl/settings"), default);

        var message = _sender.Sent.Single();
        Assert.Equal("Masz wiadomość – FR-TECH", message.Subject);
        Assert.DoesNotContain("<script>", message.HtmlBody);
        Assert.Contains("&lt;script&gt;", message.HtmlBody);
        Assert.DoesNotContain("<b>Anna</b>", message.HtmlBody);
        Assert.Contains("5 grudnia 2026, 14:03", message.HtmlBody);
    }

    [Fact]
    public async Task English_emails_use_the_english_templates_subjects_and_durations()
    {
        await new ConfirmationEmailMailboxHandler(_renderer, _composer, _sender).HandleAsync(
            new ConfirmationEmail(Guid.NewGuid(), "anna@example.com", "Anna", "https://x/c?token=t", TimeSpan.FromHours(24), Language: "en"), default);
        await new ResetPasswordEmailMailboxHandler(_renderer, _composer, _sender).HandleAsync(
            new ResetPasswordEmail(Guid.NewGuid(), "anna@example.com", "Anna", "https://x/r?token=t", TimeSpan.FromHours(1), Language: "EN"), default);
        await new NotificationEmailMailboxHandler(_renderer, _composer, _sender).HandleAsync(
            new NotificationEmail(Guid.NewGuid(), "anna@example.com", "Anna", "Message", "Hello", "Text", "https://x/app", "Reply",
                Message: "Hi!", SenderName: "Bob", SenderInitials: "B", SentAt: new DateTime(2026, 12, 5, 13, 3, 0, DateTimeKind.Utc),
                UnsubscribeUrl: "https://x/unsubscribe?token=u", Language: "en"), default);

        var (confirm, reset, notification) = (_sender.Sent[0], _sender.Sent[1], _sender.Sent[2]);
        Assert.Equal("Confirm your e-mail address – FR-TECH", confirm.Subject);
        Assert.Contains("Hi Anna,", confirm.HtmlBody);
        Assert.Contains("<html lang=\"en\">", confirm.HtmlBody);
        Assert.Contains("The link is valid for 24 hours.", confirm.TextBody);
        Assert.Equal("Password reset – FR-TECH", reset.Subject);
        Assert.Contains("60 minutes", reset.HtmlBody);
        Assert.Contains("5 December 2026, 14:03", notification.HtmlBody);
        Assert.Contains("https://x/unsubscribe?token=u", notification.TextBody);
        Assert.Contains("Manage e-mail notifications", notification.HtmlBody);

        foreach (var message in _sender.Sent)
        {
            Assert.DoesNotContain("Cześć", message.HtmlBody);
            Assert.DoesNotContain("{{", message.HtmlBody);
            Assert.DoesNotContain("{{", message.TextBody);
        }
    }

    [Fact]
    public async Task Unknown_language_falls_back_to_polish()
    {
        await new ConfirmationEmailMailboxHandler(_renderer, _composer, _sender).HandleAsync(
            new ConfirmationEmail(Guid.NewGuid(), "anna@example.com", "Anna", "https://x/c?token=t", TimeSpan.FromHours(24), Language: "de"), default);

        Assert.Equal("Potwierdź swój adres e-mail – FR-TECH", _sender.Sent.Single().Subject);
    }

    private sealed class CapturingSender : IEmailSender
    {
        public List<MimeMessage> Sent { get; } = [];

        public Task SendAsync(MimeMessage message, CancellationToken cancellationToken)
        {
            Sent.Add(message);
            return Task.CompletedTask;
        }
    }
}
