using Identity.Application.Commands.UpdatePreferences;
using Identity.Application.Mapping;
using Identity.Application.Queries.SignUp;
using Identity.Application.Services;
using Identity.Application.Validators;
using Identity.Core.Configuration;
using Identity.Core.Entities;
using Identity.Core.Exceptions;
using Identity.Core.Preferences;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

namespace MyApp.Identity.Tests.Unit;

public class PreferencesTests
{
    private readonly FakePreferencesRepository _preferences = new();
    private readonly FakeHttpContextTokenService _session = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(2026, 12, 5, 12, 0, 0, TimeSpan.Zero));

    private UpdatePreferencesHandler Handler => new(_session, _preferences, _time);

    private Guid SignedInUserWith(UserTheme theme = UserTheme.Dark, UserLanguage language = UserLanguage.Pl, bool email = true)
    {
        var userId = Guid.NewGuid();
        _preferences.Users.Add(userId);
        _preferences.Rows[userId] = new UserPreferences(userId, theme, language, email, DateTime.UnixEpoch);
        _session.SignedInUserId = userId;
        return userId;
    }

    [Fact]
    public async Task Update_changes_only_the_given_values_and_returns_all_of_them()
    {
        var userId = SignedInUserWith(UserTheme.Dark, UserLanguage.Pl, email: true);

        var result = await Handler.HandleAsync(new UpdatePreferences(Theme: "light"), default);

        Assert.Equal(new("light", "pl", true), result);
        Assert.Equal(_time.GetUtcNow().UtcDateTime, _preferences.Rows[userId].UpdatedAt);
        Assert.Equal(1, _preferences.Saves);
    }

    [Fact]
    public async Task Update_accepts_any_letter_case()
    {
        SignedInUserWith();

        var result = await Handler.HandleAsync(new UpdatePreferences(Theme: "System", Language: "EN", EmailNotifications: false), default);

        Assert.Equal(new("system", "en", false), result);
    }

    [Fact]
    public async Task Repeating_the_same_values_does_not_write()
    {
        var userId = SignedInUserWith(UserTheme.Light);

        var result = await Handler.HandleAsync(new UpdatePreferences(Theme: "light", Language: "pl", EmailNotifications: true), default);

        Assert.Equal(new("light", "pl", true), result);
        Assert.Equal(0, _preferences.Saves);
        Assert.Equal(DateTime.UnixEpoch, _preferences.Rows[userId].UpdatedAt);
    }

    [Fact]
    public async Task Missing_row_is_created_from_the_defaults()
    {
        var userId = Guid.NewGuid();
        _preferences.Users.Add(userId);
        _session.SignedInUserId = userId;

        var result = await Handler.HandleAsync(new UpdatePreferences(Language: "en"), default);

        Assert.Equal(new("dark", "en", true), result);
        Assert.True(_preferences.Rows.ContainsKey(userId));
    }

    [Fact]
    public async Task Deleted_user_gets_not_found()
    {
        _session.SignedInUserId = Guid.NewGuid();

        var exception = await Assert.ThrowsAsync<UserNotFoundException>(() => Handler.HandleAsync(new UpdatePreferences(Theme: "dark"), default));
        Assert.Equal(404, exception.StatusCode);
    }

    [Fact]
    public async Task Anonymous_request_is_rejected()
    {
        var exception = await Assert.ThrowsAsync<UnauthenticatedException>(() => Handler.HandleAsync(new UpdatePreferences(Theme: "dark"), default));
        Assert.Equal(401, exception.StatusCode);
    }

    [Theory]
    [InlineData("blue", null, false)]
    [InlineData(null, "de", false)]
    [InlineData("1", null, false)]
    [InlineData("", null, false)]
    [InlineData("dark", "en", true)]
    [InlineData(null, null, true)]
    public void Validator_accepts_only_known_values(string? theme, string? language, bool valid) =>
        Assert.Equal(valid, new UpdatePreferencesValidator().Validate(new UpdatePreferences(theme, language)).IsValid);

    [Fact]
    public void Missing_preferences_are_shown_as_the_defaults() =>
        Assert.Equal(new("dark", "pl", true), ((UserPreferences?)null).ToDto());

    [Theory]
    [InlineData(null, null, "pl")]
    [InlineData(null, UserLanguage.En, "en")]
    [InlineData("en", null, "en")]
    [InlineData("pl", UserLanguage.En, "pl")]
    public async Task Sign_up_saves_default_preferences_with_the_users_language(string? chosen, UserLanguage? header, string expected)
    {
        var users = new FakeUserRepository();
        var handler = new SignUpHandler(
            users,
            new FakeRoleRepository(),
            new FakePasswordManager(),
            new FakeMessagePublisher(),
            new FakeRequestLanguage(header),
            _time,
            Options.Create(new TermsConfiguration()));

        var result = await handler.HandleAsync(new SignUp("anna@example.com", "Anna", "Nowak", "password1", true, chosen), default);

        Assert.Equal(new("dark", expected, true), result.Preferences);
        var saved = Assert.Single(users.Users).Preferences;
        Assert.NotNull(saved);
        Assert.Equal(result.Id, saved.UserId);
    }
}
