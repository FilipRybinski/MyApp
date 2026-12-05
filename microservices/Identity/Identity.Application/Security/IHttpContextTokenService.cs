using Identity.Core.DTO;

namespace Identity.Application.Security;

public interface IHttpContextTokenService
{
    /// <summary>Id of the user from a valid session cookie, or null for an anonymous request.</summary>
    Task<Guid?> AuthenticateAsync();
    void Set(JwtDto jwt);
    void Remove();
}
