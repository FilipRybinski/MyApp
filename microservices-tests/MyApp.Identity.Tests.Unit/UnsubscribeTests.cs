using ActionTokens.Contracts;
using Identity.Application.Commands.Unsubscribe;
using Identity.Application.Messages;
using Identity.Application.Queries.CreateUnsubscribeLink;
using Identity.Application.Services;
using Identity.Core.Configuration;
using Identity.Core.Entities;
using Identity.Core.Exceptions;
using Identity.Core.Preferences;
using Mailer.Contracts;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

namespace MyApp.Identity.Tests.Unit;

public class UnsubscribeTests
{
    private readonly FakeUserRepository _users = new();
    private readonly FakePreferencesRepository _preferences = new();
    private readonly FakeActionTokensClient _tokens = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(2026, 12, 5, 12, 0, 0, TimeSpan.Zero));

    private static readonly IOptions<AccountLinksConfiguration> Links = Options.Create(new AccountLinksConfiguration
    {
        ConfirmEmailUrl = "https://fr-tech.pl/confirm-email",
        ResetPasswordUrl = "https://fr-tech.pl/reset-password",
        UnsubscribeUrl = "https://fr-tech.pl/unsubscribe",
    });

    private UnsubscribeHandler Unsubscribe => new(_tokens, _users, _preferences, _time);

    private _Identity UserWithEmailsOn()
    {
        var user = _users.AddUser();
        _preferences.Users.Add(user.Id);
        _preferences.Rows[user.Id] = new UserPreferences(user.Id, UserTheme.Light, UserLanguage.En, true, DateTime.UnixEpoch);
        return user;
    }

    [Fact]
    public async Task Link_carries_a_reusable_unsubscribe_token()
    {
        var user = UserWithEmailsOn();

        var link = await new CreateUnsubscribeLinkHandler(_preferences, _tokens, Links).HandleAsync(new CreateUnsubscribeLink(user.Id), default);

        Assert.Equal("https://fr-tech.pl/unsubscribe?token=tok%2Fen%2B1", link!.Url);
        Assert.Equal((ActionTokenPurpose.Unsubscribe, user.Id), Assert.Single(_tokens.IssuedReusable));
    }

    [Fact]
    public async Task No_link_for_a_missing_user() =>
        Assert.Null(await new CreateUnsubscribeLinkHandler(_preferences, _tokens, Links).HandleAsync(new CreateUnsubscribeLink(Guid.NewGuid()), default));

    [Fact]
    public async Task Unsubscribe_turns_off_only_email_notifications_and_masks_the_address()
    {
        var user = UserWithEmailsOn();
        _tokens.Valid[(ActionTokenPurpose.Unsubscribe, "u")] = user.Id;

        var result = await Unsubscribe.HandleAsync(new Unsubscribe("u"), default);

        Assert.Equal("a•••@example.com", result.MaskedEmail);
        var preferences = _preferences.Rows[user.Id];
        Assert.False(preferences.EmailNotifications);
        Assert.Equal(UserTheme.Light, preferences.Theme);
        Assert.Equal(UserLanguage.En, preferences.Language);
    }

    [Fact]
    public async Task Clicking_the_link_again_works_and_writes_nothing()
    {
        var user = UserWithEmailsOn();
        _tokens.Valid[(ActionTokenPurpose.Unsubscribe, "u")] = user.Id;

        await Unsubscribe.HandleAsync(new Unsubscribe("u"), default);
        await Unsubscribe.HandleAsync(new Unsubscribe("u"), default);

        Assert.Equal(1, _preferences.Saves);
    }

    [Fact]
    public async Task Token_of_another_purpose_is_not_accepted()
    {
        var user = UserWithEmailsOn();
        _tokens.Valid[(ActionTokenPurpose.PasswordReset, "u")] = user.Id;

        await Assert.ThrowsAsync<InvalidAccountLinkException>(() => Unsubscribe.HandleAsync(new Unsubscribe("u"), default));
        Assert.True(_preferences.Rows[user.Id].EmailNotifications);
    }

    [Fact]
    public async Task Link_of_a_deleted_account_is_invalid()
    {
        _tokens.Valid[(ActionTokenPurpose.Unsubscribe, "u")] = Guid.NewGuid();
        await Assert.ThrowsAsync<InvalidAccountLinkException>(() => Unsubscribe.HandleAsync(new Unsubscribe("u"), default));
    }

    [Fact]
    public async Task Account_emails_use_the_users_language()
    {
        var publisher = new FakeMessagePublisher();
        var user = _users.AddUser(confirmed: false);
        user.SetPreferences(UserPreferences.CreateDefault(user.Id, UserLanguage.En, DateTime.UtcNow));
        var emails = new AccountEmails(_users, _tokens, publisher, Links);

        await emails.SendAsync(new SendAccountEmail(Guid.NewGuid(), user.Id, AccountEmailKind.Confirmation), default);
        await emails.SendAsync(new SendAccountEmail(Guid.NewGuid(), _users.AddUser("bob@example.com").Id, AccountEmailKind.PasswordReset), default);

        Assert.Equal("en", Assert.IsType<ConfirmationEmail>(publisher.Published[0]).Language);
        // No preferences row: Polish.
        Assert.Equal("pl", Assert.IsType<ResetPasswordEmail>(publisher.Published[1]).Language);
    }
}
