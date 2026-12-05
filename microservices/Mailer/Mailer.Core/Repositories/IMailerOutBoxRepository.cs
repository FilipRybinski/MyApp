namespace Mailer.Core.Repositories;

public interface IMailerOutBoxRepository
{
    Task HandlePublishAsync<T>(T message, CancellationToken cancellationToken) where T : class;
}