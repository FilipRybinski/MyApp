using MassTransit;
using Mailer.Core.Repositories;
using Mailer.Infrastructure.DAL.Context;

namespace Mailer.Infrastructure.DAL.Repositories;

internal sealed class MailerOutBoxRepository(
    MailerDbContext dbContext,
    IPublishEndpoint publishEndpoint) : IMailerOutBoxRepository
{

    public async Task HandlePublishAsync<T>(T message, CancellationToken cancellationToken) where T : class
    {
        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        await publishEndpoint.Publish(message, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}