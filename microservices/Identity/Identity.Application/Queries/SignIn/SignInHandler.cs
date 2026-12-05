using Identity.Application.Mapping;
using Identity.Application.Security;
using Identity.Core.DTO;
using Identity.Core.Entities;
using Identity.Core.Exceptions;
using Identity.Core.Repositories;
using Shared.Core.Abstractions;

namespace Identity.Application.Queries.SignIn;

public sealed class SignInHandler(
    IAuthenticator authenticator,
    IHttpContextTokenService httpContextTokenService,
    IPasswordManager passwordManager,
    IUserIdentityRepository userIdentityRepository)
    : IQueryHandler<SignIn, IdentityDto>
{
    public async Task<IdentityDto> HandleAsync(SignIn query, CancellationToken cancellationToken)
    {
        var user = await userIdentityRepository.GetByEmailAsync(
            _Identity.NormalizeEmail(query.Email), cancellationToken);

        var verification = passwordManager.Verify(query.Password, user?.Password);
        if (user is null || verification is PasswordVerification.Failed)
        {
            throw new InvalidCredentialsException();
        }

        // Checked after the password, so only the owner of the account learns it is unconfirmed.
        if (!user.IsEmailConfirmed)
        {
            throw new EmailNotConfirmedException();
        }

        if (verification is PasswordVerification.SuccessRehashNeeded)
        {
            // Hashes from before the .NET upgrade use fewer PBKDF2 iterations; upgrade them on sign-in.
            await userIdentityRepository.UpdatePasswordAsync(
                user.Id, passwordManager.Secure(query.Password), cancellationToken);
        }

        var token = authenticator.CreateToken(user.Id, user.Role.Name);
        httpContextTokenService.Set(token);
        return user.ToDto();
    }
}
