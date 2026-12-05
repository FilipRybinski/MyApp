using Identity.Core.DTO;
using Shared.Core.Abstractions;

namespace Identity.Application.Queries.SignUp;

/// <param name="Language">
/// Optional starting language (<c>pl</c>/<c>en</c>), e.g. the one a guest picked in the navbar.
/// Without it the <c>Accept-Language</c> header decides, and Polish when that names no supported language.
/// </param>
/// <param name="AcceptTerms">The terms and privacy policy checkbox; must be true. The accepted version comes from configuration.</param>
public record SignUp(
    string Email,
    string Name,
    string Surname,
    string Password,
    bool AcceptTerms,
    string? Language = null): IQuery<IdentityDto>;
