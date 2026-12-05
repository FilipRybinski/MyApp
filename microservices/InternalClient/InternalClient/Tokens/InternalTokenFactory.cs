using System.IdentityModel.Tokens.Jwt;
using System.Reflection;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Shared.Core.Configuration;

namespace InternalClient.Tokens;

internal sealed class InternalTokenFactory(IOptions<InternalAuthorizationConfiguration> options) : IInternalTokenFactory
{
    // The calling service, e.g. "Identity.Api". Identifies who sent the internal request.
    private static readonly string ServiceName =
        Assembly.GetEntryAssembly()?.GetName().Name ?? "unknown-service";

    private readonly string _audience = options.Value.Audience;
    private readonly TimeSpan _expiry = options.Value.Expiry ?? TimeSpan.FromHours(1);
    private readonly string _issuer = options.Value.Issuer;
    private readonly JwtSecurityTokenHandler _jwtSecurityTokenHandler = new();
    private readonly SigningCredentials _signingCredentials = new(
        new SymmetricSecurityKey(Encoding.UTF8.GetBytes(options.Value.SigningKey)),
        SecurityAlgorithms.HmacSha256);

    public string CreateToken()
    {
        var now = DateTime.UtcNow;
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, ServiceName),
            new(JwtRegisteredClaimNames.Sub, ServiceName),
            new(JwtRegisteredClaimNames.UniqueName, ServiceName),
        };

        var jwt = new JwtSecurityToken(_issuer, _audience, claims, now, now.Add(_expiry), _signingCredentials);
        return _jwtSecurityTokenHandler.WriteToken(jwt);
    }
}
