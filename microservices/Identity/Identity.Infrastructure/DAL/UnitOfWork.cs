using Identity.Application.Services;
using Identity.Infrastructure.DAL.Context;

namespace Identity.Infrastructure.DAL;

internal sealed class UnitOfWork(IdentityDbContext dbContext) : IUnitOfWork
{
    public Task SaveChangesAsync(CancellationToken cancellationToken) => dbContext.SaveChangesAsync(cancellationToken);

    public async Task ExecuteInTransactionAsync(Func<CancellationToken, Task> work, CancellationToken cancellationToken)
    {
        // No retrying execution strategy is configured, and none may be: the work calls ActionTokens,
        // which must not run twice for one request.
        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        await work(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
