using Identity.Core.Entities;
using Identity.Core.Repositories;
using Identity.Infrastructure.DAL.Context;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Identity.Infrastructure.DAL.Repositories;

internal sealed class PostgresUserPreferencesRepository(IdentityDbContext dbContext) : IUserPreferencesRepository
{
    public Task<UserPreferences?> GetAsync(Guid userId, CancellationToken cancellationToken) =>
        dbContext.UserPreferences.SingleOrDefaultAsync(p => p.UserId == userId, cancellationToken);

    public Task<bool> UserExistsAsync(Guid userId, CancellationToken cancellationToken) =>
        dbContext.Identities.AnyAsync(u => u.Id == userId, cancellationToken);

    public async Task SaveAsync(UserPreferences preferences, CancellationToken cancellationToken)
    {
        var entry = dbContext.Entry(preferences);
        if (entry.State == EntityState.Detached)
        {
            dbContext.UserPreferences.Add(preferences);
        }

        try
        {
            // Only the changed columns are updated, so two quick requests changing different settings
            // (theme in one tab, language in another) do not overwrite each other.
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception)
            when (entry.State == EntityState.Added
                  && exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            // A concurrent request created the missing row first: apply this change on top of it.
            entry.State = EntityState.Detached;
            var existing = await dbContext.UserPreferences.SingleAsync(p => p.UserId == preferences.UserId, cancellationToken);
            existing.Update(preferences.Theme, preferences.Language, preferences.EmailNotifications, preferences.UpdatedAt);
            await dbContext.SaveChangesAsync(cancellationToken);
        }
    }
}
