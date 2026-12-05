using ActionTokens.Contracts;
using Identity.Application.Services;
using Identity.Core.DTO;
using Identity.Core.Entities;
using Identity.Core.Exceptions;
using Identity.Core.Repositories;
using Shared.Core.Abstractions;

namespace Identity.Application.Commands.Unsubscribe;

public sealed class UnsubscribeHandler(
    IActionTokensClient actionTokens,
    IUserIdentityRepository userIdentityRepository,
    IUserPreferencesRepository preferencesRepository,
    TimeProvider timeProvider)
    : IQueryHandler<Unsubscribe, UnsubscribedDto>
{
    public async Task<UnsubscribedDto> HandleAsync(Unsubscribe command, CancellationToken cancellationToken)
    {
        // The token is reusable, so clicking the link twice works (and changes nothing the second time).
        var userId = await actionTokens.ConsumeAsync(ActionTokenPurpose.Unsubscribe, command.Token, cancellationToken)
                     ?? throw new InvalidAccountLinkException();

        var user = await userIdentityRepository.GetByIdAsync(userId, cancellationToken)
                   ?? throw new InvalidAccountLinkException();

        var now = timeProvider.GetUtcNow().UtcDateTime;
        var preferences = await preferencesRepository.GetAsync(userId, cancellationToken);
        if (preferences is null)
        {
            preferences = UserPreferences.CreateDefault(userId, language: null, now);
            preferences.Update(theme: null, language: null, emailNotifications: false, now);
            await preferencesRepository.SaveAsync(preferences, cancellationToken);
        }
        else if (preferences.Update(theme: null, language: null, emailNotifications: false, now))
        {
            await preferencesRepository.SaveAsync(preferences, cancellationToken);
        }

        return new UnsubscribedDto(EmailMask.Mask(user.Email));
    }
}
