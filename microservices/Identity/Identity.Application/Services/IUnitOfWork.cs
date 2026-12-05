namespace Identity.Application.Services;

/// <summary>Saving and transactions of the Identity database, for handlers that span several repository calls.</summary>
public interface IUnitOfWork
{
    /// <summary>Saves pending changes, including messages published through <see cref="IMessagePublisher"/>.</summary>
    Task SaveChangesAsync(CancellationToken cancellationToken);

    /// <summary>
    /// Runs <paramref name="work"/> in one database transaction: committed when it returns, rolled back when it throws.
    /// Used to change Identity data and consume an action token as one step: the token is consumed last, inside the
    /// transaction, so a used token rolls the change back and a failed change leaves the token usable.
    /// </summary>
    Task ExecuteInTransactionAsync(Func<CancellationToken, Task> work, CancellationToken cancellationToken);
}
