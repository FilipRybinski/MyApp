using Identity.Application.Services;
using MassTransit;

namespace Identity.Infrastructure.Messaging;

/// <summary>
/// The scoped <see cref="IPublishEndpoint"/> is the EF outbox (bus outbox in HTTP requests, consumer outbox in consumers),
/// so messages are written with the next SaveChanges and delivered after the commit.
/// </summary>
internal sealed class MessagePublisher(IPublishEndpoint publishEndpoint) : IMessagePublisher
{
    public Task PublishAsync<T>(T message, CancellationToken cancellationToken) where T : class =>
        publishEndpoint.Publish(message, cancellationToken);
}
