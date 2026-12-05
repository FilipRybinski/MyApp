using ActionTokens.Contracts;
using ActionTokens.Core.Repositories;
using Shared.Core.Abstractions;

namespace ActionTokens.Application.Handlers;

public sealed class RevokeActionTokensHandler(
    IActionTokenRepository repository,
    TimeProvider timeProvider) : ICommandHandler<RevokeActionTokens>
{
    public Task HandleAsync(RevokeActionTokens command, CancellationToken cancellationToken) =>
        repository.RevokeAsync(command.Purpose, command.SubjectId, timeProvider.GetUtcNow().UtcDateTime, cancellationToken);
}
