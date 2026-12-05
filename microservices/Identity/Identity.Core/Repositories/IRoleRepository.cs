using Identity.Core.Entities;

namespace Identity.Core.Repositories;

public interface IRoleRepository
{
    Task<Role> GetDefaultRoleAsync(CancellationToken cancellationToken);
}
