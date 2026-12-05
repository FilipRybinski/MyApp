using Identity.Application.Mapping;
using Identity.Application.Security;
using Identity.Core.DTO;
using Identity.Core.Entities;
using Identity.Core.Exceptions;
using Identity.Core.Preferences;
using Identity.Core.Repositories;
using Shared.Core.Abstractions;

namespace Identity.Application.Commands.UpdatePreferences;

public sealed class UpdatePreferencesHandler(
    IHttpContextTokenService httpContextTokenService,
    IUserPreferencesRepository preferencesRepository,
    TimeProvider timeProvider)
    : IQueryHandler<UpdatePreferences, PreferencesDto>
{
    public async Task<PreferencesDto> HandleAsync(UpdatePreferences command, CancellationToken cancellationToken)
    {
        // The endpoint requires the External policy, so a missing id means the cookie stopped being valid meanwhile.
        var userId = await httpContextTokenService.AuthenticateAsync()
                     ?? throw new UnauthenticatedException();

        // The validator has already rejected unknown values.
        UserTheme? theme = command.Theme is null ? null : PreferenceValues.ParseTheme(command.Theme);
        UserLanguage? language = command.Language is null ? null : PreferenceValues.ParseLanguage(command.Language);
        var now = timeProvider.GetUtcNow().UtcDateTime;

        var preferences = await preferencesRepository.GetAsync(userId, cancellationToken);
        if (preferences is null)
        {
            // Every account gets preferences at sign-up (and the migration added them for older accounts),
            // so this only happens for a deleted user, or as a safety net for a row that went missing.
            if (!await preferencesRepository.UserExistsAsync(userId, cancellationToken))
            {
                throw new UserNotFoundException();
            }

            preferences = UserPreferences.CreateDefault(userId, language: null, now);
            preferences.Update(theme, language, command.EmailNotifications, now);
            await preferencesRepository.SaveAsync(preferences, cancellationToken);
        }
        else if (preferences.Update(theme, language, command.EmailNotifications, now))
        {
            // The UI saves on every click: an unchanged value costs only the read.
            await preferencesRepository.SaveAsync(preferences, cancellationToken);
        }

        return preferences.ToDto();
    }
}
