using Identity.Core.Entities;

namespace Identity.Core.Repositories;

public interface IUserPreferencesRepository
{
    /// <summary>Preferences of a user, tracked for <see cref="SaveAsync"/>; null when they have not been created.</summary>
    Task<UserPreferences?> GetAsync(Guid userId, CancellationToken cancellationToken);

    Task<bool> UserExistsAsync(Guid userId, CancellationToken cancellationToken);

    /// <summary>Saves changes of preferences from <see cref="GetAsync"/>, or inserts new ones.</summary>
    Task SaveAsync(UserPreferences preferences, CancellationToken cancellationToken);
}
