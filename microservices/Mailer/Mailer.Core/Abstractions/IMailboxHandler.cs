namespace Mailer.Core.Abstractions;

/// <summary>Turns one message contract into an e-mail and sends it.</summary>
public interface IMailboxHandler<in TMessage> where TMessage : class
{
    Task HandleAsync(TMessage message, CancellationToken cancellationToken);
}
