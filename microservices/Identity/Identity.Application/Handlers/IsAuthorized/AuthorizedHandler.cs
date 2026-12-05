using Identity.Application.Security;
using Identity.Core.DTO;
using Identity.Core.Repositories;

namespace Identity.Application.Handlers.IsAuthorized;

public sealed class AuthorizedHandler(
    IUserIdentityRepository userIdentityRepository,
    IHttpContextTokenService httpContextTokenService)
    : IAuthorizedHandler
{
    public async Task<IdentityDto?> HandleAsync(CancellationToken cancellationToken)
    {
        // Anonymous requests are answered without a database query.
        var userId = await httpContextTokenService.AuthenticateAsync();
        return userId is { } id
            ? await userIdentityRepository.GetByIdAsync(id, cancellationToken)
            : null;
    }
}
