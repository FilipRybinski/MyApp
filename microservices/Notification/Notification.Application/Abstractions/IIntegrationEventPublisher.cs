namespace Notification.Application.Abstractions;

/// <summary>
/// Publishes a RabbitMQ message through the transactional outbox: it is stored with the next
/// <see cref="Core.Repositories.INotificationRepository.SaveChangesAsync"/> and sent after the commit.
/// </summary>
public interface IIntegrationEventPublisher
{
    Task PublishAsync<T>(T message, CancellationToken cancellationToken) where T : class;
}
