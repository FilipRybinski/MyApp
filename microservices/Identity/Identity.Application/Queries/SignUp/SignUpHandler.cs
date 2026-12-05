using Identity.Application.Mapping;
using Identity.Application.Messages;
using Identity.Application.Security;
using Identity.Application.Services;
using Identity.Core.Configuration;
using Identity.Core.DTO;
using Identity.Core.Entities;
using Identity.Core.Preferences;
using Identity.Core.Repositories;
using Microsoft.Extensions.Options;
using Shared.Core.Abstractions;

namespace Identity.Application.Queries.SignUp;

public sealed class SignUpHandler(
    IUserIdentityRepository userIdentityRepository,
    IRoleRepository userRoleRepository,
    IPasswordManager passwordManager,
    IMessagePublisher publisher,
    IRequestLanguage requestLanguage,
    TimeProvider timeProvider,
    IOptions<TermsConfiguration> terms)
    : IQueryHandler<SignUp, IdentityDto>
{
    public async Task<IdentityDto> HandleAsync(SignUp query, CancellationToken cancellationToken)
    {
        var defaultUserRole = await userRoleRepository.GetDefaultRoleAsync(cancellationToken);

        // AcceptTerms is checked by the validator; the version is the server's, not the client's.
        var user = new _Identity(
            query.Email,
            passwordManager.Secure(query.Password),
            query.Name,
            query.Surname,
            defaultUserRole.Id,
            terms.Value.CurrentVersion);

        // Saved together with the user (one INSERT transaction), so an account never exists without preferences.
        UserLanguage? language = PreferenceValues.TryParseLanguage(query.Language, out var chosen) ? chosen : requestLanguage.Get();
        user.SetPreferences(UserPreferences.CreateDefault(user.Id, language, timeProvider.GetUtcNow().UtcDateTime));

        // The confirmation e-mail is queued in the same transaction as the account (outbox): either both are saved
        // or neither, and sign-up does not wait for ActionTokens or Mailer. A duplicate e-mail is rejected by the
        // unique index before anything is queued.
        await publisher.PublishAsync(
            new SendAccountEmail(Guid.CreateVersion7(), user.Id, AccountEmailKind.Confirmation), cancellationToken);
        await userIdentityRepository.AddAsync(user, cancellationToken);

        return user.ToDto();
    }
}
