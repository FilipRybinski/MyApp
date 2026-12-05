using Identity.Core.DTO;
using Identity.Core.Entities;
using Identity.Core.Exceptions;
using Identity.Core.Preferences;
using Identity.Application.Mapping;
using Identity.Core.Repositories;
using Identity.Infrastructure.DAL.Context;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Identity.Infrastructure.DAL.Repositories;

internal sealed class PostgresUserIdentityRepository(IdentityDbContext dbContext) : IUserIdentityRepository
{
    public async Task<IdentityDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken)
    {
        // One query with a LEFT JOIN on the 1–1 preferences table; the password hash is never read.
        var user = await dbContext.Identities
            .AsNoTracking()
            .Where(u => u.Id == id)
            .Select(u => new { u.Id, u.Email, u.Name, u.Surname, u.Preferences })
            .SingleOrDefaultAsync(cancellationToken);

        return user is null
            ? null
            : new IdentityDto(user.Id, user.Email, user.Name, user.Surname, user.Preferences.ToDto());
    }

    public Task<_Identity?> GetByEmailAsync(string email, CancellationToken cancellationToken) =>
        dbContext.Identities
            .AsNoTracking()
            .Include(u => u.Role)
            .Include(u => u.Preferences)
            .SingleOrDefaultAsync(u => u.Email == email, cancellationToken);

    public async Task AddAsync(_Identity user, CancellationToken cancellationToken)
    {
        dbContext.Identities.Add(user);
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception)
            when (exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            dbContext.Entry(user).State = EntityState.Detached;
            throw new UserAlreadyExistsException();
        }
    }

    public Task UpdatePasswordAsync(Guid id, string securedPassword, CancellationToken cancellationToken) =>
        dbContext.Identities
            .Where(u => u.Id == id)
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.Password, securedPassword), cancellationToken);

    public async Task<bool> ConfirmEmailAsync(Guid id, DateTime confirmedAt, CancellationToken cancellationToken) =>
        await dbContext.Identities
            .Where(u => u.Id == id)
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.EmailConfirmedAt, u => u.EmailConfirmedAt ?? confirmedAt), cancellationToken) > 0;

    public async Task<bool> ResetPasswordAsync(Guid id, string securedPassword, DateTime now, CancellationToken cancellationToken) =>
        await dbContext.Identities
            .Where(u => u.Id == id)
            .ExecuteUpdateAsync(s => s
                .SetProperty(u => u.Password, securedPassword)
                .SetProperty(u => u.EmailConfirmedAt, u => u.EmailConfirmedAt ?? now), cancellationToken) > 0;

    public bool IsEmailAlreadyExists(string email) => dbContext.Identities.Any(u => u.Email == email);

    public async Task<AccountEmailRecipient?> GetEmailRecipientAsync(Guid id, CancellationToken cancellationToken)
    {
        var user = await dbContext.Identities
            .AsNoTracking()
            .Where(u => u.Id == id)
            .Select(u => new
            {
                u.Id,
                u.Email,
                u.Name,
                u.EmailConfirmedAt,
                Language = u.Preferences == null ? (UserLanguage?)null : u.Preferences.Language,
            })
            .SingleOrDefaultAsync(cancellationToken);

        return user is null
            ? null
            : new AccountEmailRecipient(
                user.Id,
                user.Email,
                user.Name,
                PreferenceValues.ToValue(user.Language ?? UserPreferences.DefaultLanguage),
                user.EmailConfirmedAt is not null);
    }
}
