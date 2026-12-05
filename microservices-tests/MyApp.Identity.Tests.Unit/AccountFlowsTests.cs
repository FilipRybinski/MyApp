using ActionTokens.Contracts;
using Identity.Application.Commands.ConfirmEmail;
using Identity.Application.Commands.ForgotPassword;
using Identity.Application.Commands.ResendConfirmationEmail;
using Identity.Application.Commands.ResetPassword;
using Identity.Application.Messages;
using Identity.Application.Queries.SignIn;
using Identity.Application.Services;
using Identity.Core.Configuration;
using Identity.Core.Exceptions;
using Mailer.Contracts;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

namespace MyApp.Identity.Tests.Unit;

public class AccountFlowsTests
{
    private readonly FakeUserRepository _users = new();
    private readonly FakeActionTokensClient _tokens = new();
    private readonly FakeMessagePublisher _publisher = new();
    private readonly FakeUnitOfWork _unitOfWork = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(2026, 12, 5, 12, 0, 0, TimeSpan.Zero));

    private AccountEmails AccountEmails => new(_users, _tokens, _publisher, Options.Create(new AccountLinksConfiguration
    {
        ConfirmEmailUrl = "https://fr-tech.pl/confirm-email",
        ResetPasswordUrl = "https://fr-tech.pl/reset-password",
    }));

    private ConfirmEmailHandler ConfirmHandler => new(_tokens, _users, _unitOfWork, _time);

    private ResetPasswordHandler ResetHandler =>
        new(_tokens, _users, new FakePasswordManager(), _unitOfWork, _time, NullLogger<ResetPasswordHandler>.Instance);

    // --- background sending (SendAccountEmail consumer) ---

    [Fact]
    public async Task Confirmation_email_carries_an_escaped_link_the_lifetime_and_the_request_id()
    {
        var user = _users.AddUser(confirmed: false);
        var message = new SendAccountEmail(Guid.NewGuid(), user.Id, AccountEmailKind.Confirmation);

        Assert.Equal(AccountEmailOutcome.Sent, await AccountEmails.SendAsync(message, default));

        var email = Assert.IsType<ConfirmationEmail>(Assert.Single(_publisher.Published));
        Assert.Equal("https://fr-tech.pl/confirm-email?token=tok%2Fen%2B1", email.ConfirmUrl);
        Assert.Equal(TimeSpan.FromHours(24), email.ValidFor);
        Assert.Equal(("Anna", user.Email, message.Id), (email.Name, email.Email, email.Id));
        Assert.Equal((ActionTokenPurpose.EmailConfirmation, user.Id, message.Id), Assert.Single(_tokens.Issued));
    }

    [Fact]
    public async Task Reset_email_uses_a_reset_token_and_link()
    {
        var user = _users.AddUser();

        await AccountEmails.SendAsync(new SendAccountEmail(Guid.NewGuid(), user.Id, AccountEmailKind.PasswordReset), default);

        var email = Assert.IsType<ResetPasswordEmail>(Assert.Single(_publisher.Published));
        Assert.StartsWith("https://fr-tech.pl/reset-password?token=", email.ResetUrl);
        Assert.Equal(ActionTokenPurpose.PasswordReset, Assert.Single(_tokens.Issued).Purpose);
    }

    [Fact]
    public async Task Throttled_token_publishes_nothing()
    {
        _tokens.Throttle = true;

        var outcome = await AccountEmails.SendAsync(
            new SendAccountEmail(Guid.NewGuid(), _users.AddUser().Id, AccountEmailKind.PasswordReset), default);

        Assert.Equal(AccountEmailOutcome.Throttled, outcome);
        Assert.Empty(_publisher.Published);
    }

    [Fact]
    public async Task Confirmation_for_an_already_confirmed_or_deleted_user_is_skipped_without_a_token()
    {
        var confirmed = _users.AddUser(confirmed: true);

        Assert.Equal(AccountEmailOutcome.NotNeeded,
            await AccountEmails.SendAsync(new SendAccountEmail(Guid.NewGuid(), confirmed.Id, AccountEmailKind.Confirmation), default));
        Assert.Equal(AccountEmailOutcome.UserGone,
            await AccountEmails.SendAsync(new SendAccountEmail(Guid.NewGuid(), Guid.NewGuid(), AccountEmailKind.Confirmation), default));
        Assert.Empty(_tokens.Issued);
        Assert.Empty(_publisher.Published);
    }

    [Fact]
    public void Link_builder_appends_to_an_existing_query() =>
        Assert.Equal("https://x/p?lang=pl&token=a", AccountEmails.BuildLink("https://x/p?lang=pl", "a"));

    // --- requests that queue an e-mail ---

    [Fact]
    public async Task Forgot_password_for_an_unknown_email_queues_nothing()
    {
        await new ForgotPasswordHandler(_users, _publisher, _unitOfWork).HandleAsync(new ForgotPassword("ghost@example.com"), default);

        Assert.Empty(_publisher.Published);
        Assert.Equal(0, _unitOfWork.Saves);
    }

    [Fact]
    public async Task Forgot_password_normalizes_the_email_and_queues_a_reset_email_without_calling_other_services()
    {
        var user = _users.AddUser();

        await new ForgotPasswordHandler(_users, _publisher, _unitOfWork).HandleAsync(new ForgotPassword("  Anna@Example.com "), default);

        var message = Assert.IsType<SendAccountEmail>(Assert.Single(_publisher.Published));
        Assert.Equal((user.Id, AccountEmailKind.PasswordReset), (message.UserId, message.Kind));
        Assert.Equal(1, _unitOfWork.Saves);
        Assert.Empty(_tokens.Issued);
    }

    [Fact]
    public async Task Resend_queues_only_for_unconfirmed_accounts()
    {
        _users.AddUser(confirmed: true);
        var unconfirmed = _users.AddUser("jan@example.com", confirmed: false);
        var handler = new ResendConfirmationEmailHandler(_users, _publisher, _unitOfWork);

        await handler.HandleAsync(new ResendConfirmationEmail("anna@example.com"), default);
        await handler.HandleAsync(new ResendConfirmationEmail("jan@example.com"), default);

        var message = Assert.IsType<SendAccountEmail>(Assert.Single(_publisher.Published));
        Assert.Equal((unconfirmed.Id, AccountEmailKind.Confirmation), (message.UserId, message.Kind));
    }

    // --- links: change and consume in one transaction ---

    [Fact]
    public async Task Confirm_email_marks_the_user_confirmed_and_consumes_the_token()
    {
        var user = _users.AddUser(confirmed: false);
        _tokens.Valid[(ActionTokenPurpose.EmailConfirmation, "t")] = user.Id;

        await ConfirmHandler.HandleAsync(new ConfirmEmail("t"), default);

        Assert.Equal(_time.GetUtcNow().UtcDateTime, _users.Confirmed[user.Id]);
        Assert.False(_tokens.Valid.ContainsKey((ActionTokenPurpose.EmailConfirmation, "t")));
        Assert.Equal(1, _unitOfWork.Commits);
    }

    [Fact]
    public async Task Confirm_email_with_a_bad_token_fails_before_any_change()
    {
        await Assert.ThrowsAsync<InvalidAccountLinkException>(() => ConfirmHandler.HandleAsync(new ConfirmEmail("nope"), default));

        Assert.Equal(0, _unitOfWork.Commits + _unitOfWork.Rollbacks);
    }

    [Fact]
    public async Task Confirm_email_for_a_deleted_account_keeps_the_token()
    {
        _tokens.Valid[(ActionTokenPurpose.EmailConfirmation, "t")] = Guid.NewGuid();

        await Assert.ThrowsAsync<InvalidAccountLinkException>(() => ConfirmHandler.HandleAsync(new ConfirmEmail("t"), default));

        Assert.True(_tokens.Valid.ContainsKey((ActionTokenPurpose.EmailConfirmation, "t")));
        Assert.Equal(1, _unitOfWork.Rollbacks);
    }

    [Fact]
    public async Task Reset_token_for_email_confirmation_is_not_accepted()
    {
        var user = _users.AddUser();
        _tokens.Valid[(ActionTokenPurpose.EmailConfirmation, "t")] = user.Id;

        await Assert.ThrowsAsync<InvalidAccountLinkException>(() => ResetHandler.HandleAsync(new ResetPassword("t", "newpassword1"), default));
        Assert.Empty(_users.Passwords);
    }

    [Fact]
    public async Task Reset_password_sets_the_new_hash_confirms_the_address_and_revokes_confirmation_links()
    {
        var user = _users.AddUser(confirmed: false);
        _tokens.Valid[(ActionTokenPurpose.PasswordReset, "t")] = user.Id;

        await ResetHandler.HandleAsync(new ResetPassword("t", "newpassword1"), default);

        Assert.Equal("hashed:newpassword1", _users.Passwords[user.Id]);
        Assert.True(_users.Confirmed.ContainsKey(user.Id));
        Assert.Contains((ActionTokenPurpose.EmailConfirmation, user.Id), _tokens.Revoked);
        Assert.Equal(1, _unitOfWork.Commits);
    }

    [Fact]
    public async Task Reset_password_is_rolled_back_when_the_token_was_used_in_the_meantime()
    {
        var user = _users.AddUser();
        _tokens.Valid[(ActionTokenPurpose.PasswordReset, "t")] = user.Id;
        _tokens.UsedConcurrently = true;

        await Assert.ThrowsAsync<InvalidAccountLinkException>(() => ResetHandler.HandleAsync(new ResetPassword("t", "newpassword1"), default));

        Assert.Equal((0, 1), (_unitOfWork.Commits, _unitOfWork.Rollbacks));
        Assert.Empty(_tokens.Revoked);
    }

    [Fact]
    public async Task Reset_password_succeeds_when_revoking_old_confirmation_links_fails()
    {
        var user = _users.AddUser();
        _tokens.Valid[(ActionTokenPurpose.PasswordReset, "t")] = user.Id;
        _tokens.FailRevoke = true;

        await ResetHandler.HandleAsync(new ResetPassword("t", "newpassword1"), default);

        Assert.Equal(1, _unitOfWork.Commits);
    }

    [Fact]
    public async Task Sign_in_with_an_unconfirmed_email_is_refused_without_a_session()
    {
        _users.AddUser(confirmed: false);
        var cookies = new FakeHttpContextTokenService();

        await Assert.ThrowsAsync<EmailNotConfirmedException>(() =>
            new SignInHandler(new FakeAuthenticator(), cookies, new FakePasswordManager(), _users)
                .HandleAsync(new SignIn("anna@example.com", "password"), default));
        Assert.Null(cookies.Cookie);
    }
}
