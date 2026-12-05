using ActionTokens.Application.Handlers;
using ActionTokens.Contracts;
using ActionTokens.Core.Configuration;
using ActionTokens.Core.Exceptions;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

namespace MyApp.ActionTokens.Tests.Unit;

public class ActionTokenHandlersTests
{
    private readonly InMemoryActionTokenRepository _repository = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(2026, 12, 5, 12, 0, 0, TimeSpan.Zero));
    private readonly Guid _user = Guid.NewGuid();

    private readonly ActionTokensConfiguration _configuration = new()
    {
        Purposes =
        {
            [ActionTokenPurpose.EmailConfirmation] = new PurposeSettings
            {
                Lifetime = TimeSpan.FromHours(24), MaxLifetime = TimeSpan.FromDays(7), Cooldown = TimeSpan.FromMinutes(1),
            },
        },
    };

    private IssueActionTokenHandler Issuer => new(_repository, Options.Create(_configuration), _time);
    private ConsumeActionTokenHandler Consumer => new(_repository, _time);
    private CheckActionTokenHandler Checker => new(_repository, _time);

    [Fact]
    public async Task Check_tells_the_subject_and_leaves_the_token_usable()
    {
        var issued = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user), default);

        var checkedToken = await Checker.HandleAsync(new CheckActionToken(ActionTokenPurpose.EmailConfirmation, issued!.Token), default);
        Assert.Equal(_user, checkedToken.SubjectId);
        Assert.Equal(issued.ExpiresAt, checkedToken.ExpiresAt);

        await Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, issued.Token), default);
        await Assert.ThrowsAsync<InvalidActionTokenException>(() =>
            Checker.HandleAsync(new CheckActionToken(ActionTokenPurpose.EmailConfirmation, issued.Token), default));
    }

    [Fact]
    public async Task Check_rejects_a_token_of_another_purpose() =>
        await Assert.ThrowsAsync<InvalidActionTokenException>(async () =>
        {
            var issued = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user), default);
            await Checker.HandleAsync(new CheckActionToken(ActionTokenPurpose.PasswordReset, issued!.Token), default);
        });

    [Fact]
    public async Task Retry_of_the_same_request_skips_the_cooldown_and_replaces_the_earlier_token()
    {
        var requestId = Guid.NewGuid();
        var first = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user, RequestId: requestId), default);

        var retry = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user, RequestId: requestId), default);

        Assert.NotNull(retry);
        await Assert.ThrowsAsync<InvalidActionTokenException>(() =>
            Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, first!.Token), default));
        Assert.Equal(_user, (await Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, retry.Token), default)).SubjectId);
    }

    [Fact]
    public async Task Another_request_within_the_cooldown_is_still_refused()
    {
        await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user, RequestId: Guid.NewGuid()), default);

        Assert.Null(await Issuer.HandleAsync(
            new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user, RequestId: Guid.NewGuid()), default));
    }

    [Fact]
    public async Task Issued_token_is_consumed_once_and_returns_its_subject()
    {
        var issued = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user), default);

        Assert.NotNull(issued);
        Assert.Equal(TimeSpan.FromHours(24), issued.Lifetime);
        Assert.Equal(_time.GetUtcNow().UtcDateTime.AddHours(24), issued.ExpiresAt);
        Assert.NotEqual(issued.Token, _repository.Tokens.Single().TokenHash);

        var consumed = await Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, issued.Token), default);
        Assert.Equal(_user, consumed.SubjectId);

        await Assert.ThrowsAsync<InvalidActionTokenException>(() =>
            Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, issued.Token), default));
    }

    [Fact]
    public async Task Token_is_rejected_for_another_purpose()
    {
        var issued = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user), default);

        await Assert.ThrowsAsync<InvalidActionTokenException>(() =>
            Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.PasswordReset, issued!.Token), default));
    }

    [Fact]
    public async Task Token_is_rejected_after_it_expires()
    {
        var issued = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user), default);
        _time.Advance(TimeSpan.FromHours(24));

        await Assert.ThrowsAsync<InvalidActionTokenException>(() =>
            Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, issued!.Token), default));
    }

    [Fact]
    public async Task Second_token_within_cooldown_is_refused_and_after_it_revokes_the_first()
    {
        var first = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user), default);
        Assert.Null(await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user), default));

        _time.Advance(TimeSpan.FromMinutes(1));
        var second = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user), default);
        Assert.NotNull(second);

        await Assert.ThrowsAsync<InvalidActionTokenException>(() =>
            Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, first!.Token), default));
        Assert.Equal(_user, (await Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, second.Token), default)).SubjectId);
    }

    [Fact]
    public async Task Multi_use_token_works_until_its_limit()
    {
        var issued = await Issuer.HandleAsync(new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user, MaxUses: 2), default);
        var consume = new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, issued!.Token);

        await Consumer.HandleAsync(consume, default);
        await Consumer.HandleAsync(consume, default);
        await Assert.ThrowsAsync<InvalidActionTokenException>(() => Consumer.HandleAsync(consume, default));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(8 * 24 * 60)]
    public async Task Lifetime_outside_the_allowed_range_is_rejected(int minutes)
    {
        await Assert.ThrowsAsync<InvalidActionTokenRequestException>(() => Issuer.HandleAsync(
            new IssueActionToken(ActionTokenPurpose.EmailConfirmation, _user, TimeSpan.FromMinutes(minutes)), default));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public async Task Empty_token_is_rejected_without_a_lookup(string token)
    {
        await Assert.ThrowsAsync<InvalidActionTokenException>(() =>
            Consumer.HandleAsync(new ConsumeActionToken(ActionTokenPurpose.EmailConfirmation, token), default));
    }
}
