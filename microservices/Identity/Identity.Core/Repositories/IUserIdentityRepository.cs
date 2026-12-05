using Identity.Core.DTO;
using Identity.Core.Entities;

namespace Identity.Core.Repositories;

public interface IUserIdentityRepository
{
    /// <summary>Profile of a user, without the password hash; null when the user does not exist.</summary>
    Task<IdentityDto?> GetByIdAsync(Guid id, CancellationToken cancellationToken);

    /// <summary>User with the role, for signing in. <paramref name="email"/> must be normalized.</summary>
    Task<_Identity?> GetByEmailAsync(string email, CancellationToken cancellationToken);

    /// <summary>
    /// Saves a new user, and messages published before it (outbox), in one transaction;
    /// throws <see cref="Exceptions.UserAlreadyExistsException"/> on a taken e-mail.
    /// </summary>
    Task AddAsync(_Identity user, CancellationToken cancellationToken);

    Task UpdatePasswordAsync(Guid id, string securedPassword, CancellationToken cancellationToken);

    /// <summary>Marks the e-mail address as confirmed (keeps the first confirmation time). False when the user does not exist.</summary>
    Task<bool> ConfirmEmailAsync(Guid id, DateTime confirmedAt, CancellationToken cancellationToken);

    /// <summary>
    /// Sets a new password after a reset. The reset link reached the mailbox, so it also confirms the address.
    /// False when the user does not exist.
    /// </summary>
    Task<bool> ResetPasswordAsync(Guid id, string securedPassword, DateTime now, CancellationToken cancellationToken);

    /// <summary><paramref name="email"/> must be normalized.</summary>
    bool IsEmailAlreadyExists(string email);

    /// <summary>Recipient data for an account e-mail; null when the user no longer exists.</summary>
    Task<AccountEmailRecipient?> GetEmailRecipientAsync(Guid id, CancellationToken cancellationToken);
}
