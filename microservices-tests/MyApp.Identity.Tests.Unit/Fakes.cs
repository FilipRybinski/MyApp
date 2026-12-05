using ActionTokens.Contracts;
using Identity.Application.Security;
using Identity.Application.Services;
using Identity.Core.DTO;
using Identity.Core.Entities;
using Identity.Core.Preferences;
using Identity.Core.Repositories;

namespace MyApp.Identity.Tests.Unit;

internal sealed class FakeUserRepository : IUserIdentityRepository
{
    public List<_Identity> Users { get; } = [];
    public Dictionary<Guid, DateTime> Confirmed { get; } = [];
    public Dictionary<Guid, string> Passwords { get; } = [];

    public _Identity AddUser(string email = "anna@example.com", bool confirmed = true)
    {
        var user = new _Identity(email, "hash", "Anna", "Nowak", Guid.NewGuid(), "2026-12-05");
        if (confirmed)
        {
            typeof(_Identity).GetProperty(nameof(_Identity.EmailConfirmedAt))!.SetValue(user, DateTime.UtcNow);
        }

        Users.Add(user);
        return user;
    }

    public Task<IdentityDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken) =>
        Task.FromResult(Users.SingleOrDefault(u => u.Id == id) is { } user
            ? new IdentityDto(user.Id, user.Email, user.Name, user.Surname, new PreferencesDto("dark", "pl", true))
            : null);

    public Task<_Identity?> GetByEmailAsync(string email, CancellationToken cancellationToken) =>
        Task.FromResult(Users.SingleOrDefault(u => u.Email == email));

    public Task AddAsync(_Identity user, CancellationToken cancellationToken)
    {
        Users.Add(user);
        return Task.CompletedTask;
    }

    public Task UpdatePasswordAsync(Guid id, string securedPassword, CancellationToken cancellationToken)
    {
        Passwords[id] = securedPassword;
        return Task.CompletedTask;
    }

    public Task<bool> ConfirmEmailAsync(Guid id, DateTime confirmedAt, CancellationToken cancellationToken)
    {
        if (Users.All(u => u.Id != id)) return Task.FromResult(false);
        Confirmed.TryAdd(id, confirmedAt);
        return Task.FromResult(true);
    }

    public Task<bool> ResetPasswordAsync(Guid id, string securedPassword, DateTime now, CancellationToken cancellationToken)
    {
        if (Users.All(u => u.Id != id)) return Task.FromResult(false);
        Passwords[id] = securedPassword;
        Confirmed.TryAdd(id, now);
        return Task.FromResult(true);
    }

    public bool IsEmailAlreadyExists(string email) => Users.Any(u => u.Email == email);

    public Task<AccountEmailRecipient?> GetEmailRecipientAsync(Guid id, CancellationToken cancellationToken) =>
        Task.FromResult(Users.SingleOrDefault(u => u.Id == id) is { } user
            ? new AccountEmailRecipient(user.Id, user.Email, user.Name,
                PreferenceValues.ToValue(user.Preferences?.Language ?? UserPreferences.DefaultLanguage),
                user.IsEmailConfirmed || Confirmed.ContainsKey(user.Id))
            : null);
}

internal sealed class FakeActionTokensClient : IActionTokensClient
{
    public Dictionary<(ActionTokenPurpose, string), Guid> Valid { get; } = [];
    public List<(ActionTokenPurpose Purpose, Guid UserId, Guid RequestId)> Issued { get; } = [];
    public List<(ActionTokenPurpose Purpose, Guid UserId)> Revoked { get; } = [];
    public bool Throttle { get; set; }
    public bool FailRevoke { get; set; }
    public string NextToken { get; set; } = "tok/en+1";

    /// <summary>Simulates another request using the token between the check and the consume.</summary>
    public bool UsedConcurrently { get; set; }

    public Task<IssuedActionToken?> IssueAsync(ActionTokenPurpose purpose, Guid userId, Guid requestId, CancellationToken cancellationToken)
    {
        if (Throttle) return Task.FromResult<IssuedActionToken?>(null);
        Issued.Add((purpose, userId, requestId));
        var lifetime = purpose == ActionTokenPurpose.PasswordReset ? TimeSpan.FromHours(1) : TimeSpan.FromHours(24);
        return Task.FromResult<IssuedActionToken?>(new IssuedActionToken(NextToken, DateTime.UtcNow + lifetime, lifetime));
    }

    public List<(ActionTokenPurpose Purpose, Guid UserId)> IssuedReusable { get; } = [];

    public Task<IssuedActionToken?> IssueReusableAsync(ActionTokenPurpose purpose, Guid userId, CancellationToken cancellationToken)
    {
        IssuedReusable.Add((purpose, userId));
        Valid[(purpose, NextToken)] = userId;
        return Task.FromResult<IssuedActionToken?>(new IssuedActionToken(NextToken, DateTime.UtcNow.AddDays(60), TimeSpan.FromDays(60)));
    }

    /// <summary>Purposes whose tokens survive consumption (reusable tokens).</summary>
    public HashSet<ActionTokenPurpose> Reusable { get; } = [ActionTokenPurpose.Unsubscribe];

    public Task<Guid?> CheckAsync(ActionTokenPurpose purpose, string token, CancellationToken cancellationToken) =>
        Task.FromResult(Valid.TryGetValue((purpose, token), out var userId) ? userId : (Guid?)null);

    public Task<Guid?> ConsumeAsync(ActionTokenPurpose purpose, string token, CancellationToken cancellationToken)
    {
        if (UsedConcurrently) return Task.FromResult<Guid?>(null);
        if (Reusable.Contains(purpose))
            return Task.FromResult(Valid.TryGetValue((purpose, token), out var reusableUserId) ? reusableUserId : (Guid?)null);
        return Task.FromResult(Valid.Remove((purpose, token), out var userId) ? userId : (Guid?)null);
    }

    public Task RevokeAsync(ActionTokenPurpose purpose, Guid userId, CancellationToken cancellationToken)
    {
        if (FailRevoke) throw new HttpRequestException("ActionTokens is down");
        Revoked.Add((purpose, userId));
        return Task.CompletedTask;
    }
}

/// <summary>Messages "published" to the outbox; they count as sent only after <see cref="FakeUnitOfWork"/> or a repository saves.</summary>
internal sealed class FakeMessagePublisher : IMessagePublisher
{
    public List<object> Published { get; } = [];

    public Task PublishAsync<T>(T message, CancellationToken cancellationToken) where T : class
    {
        Published.Add(message);
        return Task.CompletedTask;
    }
}

internal sealed class FakeUnitOfWork : IUnitOfWork
{
    public int Saves { get; private set; }
    public int Commits { get; private set; }
    public int Rollbacks { get; private set; }

    public Task SaveChangesAsync(CancellationToken cancellationToken)
    {
        Saves++;
        return Task.CompletedTask;
    }

    public async Task ExecuteInTransactionAsync(Func<CancellationToken, Task> work, CancellationToken cancellationToken)
    {
        try
        {
            await work(cancellationToken);
        }
        catch
        {
            Rollbacks++;
            throw;
        }

        Commits++;
    }
}

internal sealed class FakePasswordManager : IPasswordManager
{
    public string Secure(string password) => $"hashed:{password}";

    public PasswordVerification Verify(string password, string? securedPassword) =>
        securedPassword is not null ? PasswordVerification.Success : PasswordVerification.Failed;
}

internal sealed class FakeAuthenticator : IAuthenticator
{
    public JwtDto CreateToken(Guid id, string role) => new() { AccessToken = "jwt" };
}

internal sealed class FakeHttpContextTokenService : IHttpContextTokenService
{
    public JwtDto? Cookie { get; private set; }
    public Guid? SignedInUserId { get; set; }
    public Task<Guid?> AuthenticateAsync() => Task.FromResult(SignedInUserId);
    public void Set(JwtDto jwt) => Cookie = jwt;
    public void Remove() => Cookie = null;
}

internal sealed class FakePreferencesRepository : IUserPreferencesRepository
{
    public Dictionary<Guid, UserPreferences> Rows { get; } = [];
    public HashSet<Guid> Users { get; } = [];
    public int Saves { get; private set; }

    public Task<UserPreferences?> GetAsync(Guid userId, CancellationToken cancellationToken) =>
        Task.FromResult(Rows.GetValueOrDefault(userId));

    public Task<bool> UserExistsAsync(Guid userId, CancellationToken cancellationToken) =>
        Task.FromResult(Users.Contains(userId));

    public Task SaveAsync(UserPreferences preferences, CancellationToken cancellationToken)
    {
        Rows[preferences.UserId] = preferences;
        Saves++;
        return Task.CompletedTask;
    }
}

internal sealed class FakeRequestLanguage(UserLanguage? language = null) : IRequestLanguage
{
    public UserLanguage? Get() => language;
}

internal sealed class FakeRoleRepository : IRoleRepository
{
    public Task<Role> GetDefaultRoleAsync(CancellationToken cancellationToken) => Task.FromResult(new Role("User"));
}
