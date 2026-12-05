using Identity.Core.Dictionary;
using Identity.Core.Entities;
using Identity.Core.Repositories;
using Identity.Infrastructure.DAL.Context;
using Microsoft.EntityFrameworkCore;

namespace Identity.Infrastructure.DAL.Repositories;

internal sealed class PostgresRoleRepository(IdentityDbContext dbContext) : IRoleRepository
{
    public async Task<Role> GetDefaultRoleAsync(CancellationToken cancellationToken) =>
        await dbContext.Roles
            .AsNoTracking()
            .SingleOrDefaultAsync(r => r.Name == UserRoleDictionary.User, cancellationToken)
        ?? throw new InvalidOperationException($"Role '{UserRoleDictionary.User}' is missing; the database was not seeded.");
}
