using Identity.Application.Security;
using Identity.Core.Entities;
using Microsoft.AspNetCore.Identity;

namespace Identity.Infrastructure.Security;

internal sealed class PasswordManager(IPasswordHasher<_Identity> passwordHasher) : IPasswordManager
{
    // Hash compared against when the user does not exist, so that case takes as long as a wrong password.
    private readonly Lazy<string> _dummyHash = new(() => passwordHasher.HashPassword(null!, Guid.NewGuid().ToString()));

    public string Secure(string password) => passwordHasher.HashPassword(null!, password);

    public PasswordVerification Verify(string password, string? securedPassword)
    {
        if (securedPassword is null)
        {
            passwordHasher.VerifyHashedPassword(null!, _dummyHash.Value, password);
            return PasswordVerification.Failed;
        }

        return passwordHasher.VerifyHashedPassword(null!, securedPassword, password) switch
        {
            PasswordVerificationResult.Success => PasswordVerification.Success,
            PasswordVerificationResult.SuccessRehashNeeded => PasswordVerification.SuccessRehashNeeded,
            _ => PasswordVerification.Failed
        };
    }
}
