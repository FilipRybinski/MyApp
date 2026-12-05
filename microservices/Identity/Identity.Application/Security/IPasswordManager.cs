namespace Identity.Application.Security;

public interface IPasswordManager
{
    string Secure(string password);

    /// <summary>
    /// Checks a password. With a null <paramref name="securedPassword"/> (unknown user) it still spends the
    /// time of a real check and returns <see cref="PasswordVerification.Failed"/>, so response times do not
    /// reveal which e-mail addresses have an account.
    /// </summary>
    PasswordVerification Verify(string password, string? securedPassword);
}

public enum PasswordVerification
{
    Failed,
    Success,

    /// <summary>Correct, but hashed with older settings: hash it again and save.</summary>
    SuccessRehashNeeded
}
