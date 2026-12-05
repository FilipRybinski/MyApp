namespace Identity.Application.Services;

/// <summary>
/// Publishes RabbitMQ messages through the transactional outbox: a message is stored with the next
/// <c>SaveChanges</c> of the Identity database and delivered after the commit, so it goes out exactly when
/// the data change it belongs to is saved.
/// </summary>
public interface IMessagePublisher
{
    Task PublishAsync<T>(T message, CancellationToken cancellationToken) where T : class;
}
