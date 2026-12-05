using Identity.Core.DTO;
using Identity.Core.Repositories;
using Shared.Core.Abstractions;

namespace Identity.Application.Queries.GetInternalUser;

public sealed class GetInternalUserHandler(IUserIdentityRepository userIdentityRepository)
    : IQueryHandler<GetInternalUser, InternalUserDto?>
{
    public async Task<InternalUserDto?> HandleAsync(GetInternalUser query, CancellationToken cancellationToken)
    {
        var user = await userIdentityRepository.GetByIdAsync(query.Id, cancellationToken);
        return user is null
            ? null
            : new InternalUserDto(user.Id, user.Email, user.Name, user.Surname, user.Preferences.EmailNotifications, user.Preferences.Language);
    }
}
