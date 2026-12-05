using ActionTokens.Contracts;
using Identity.Application.Services;
using Identity.Core.Configuration;
using Identity.Core.DTO;
using Identity.Core.Repositories;
using Microsoft.Extensions.Options;
using Shared.Core.Abstractions;

namespace Identity.Application.Queries.CreateUnsubscribeLink;

public sealed class CreateUnsubscribeLinkHandler(
    IUserPreferencesRepository preferencesRepository,
    IActionTokensClient actionTokens,
    IOptions<AccountLinksConfiguration> links)
    : IQueryHandler<CreateUnsubscribeLink, UnsubscribeLinkDto?>
{
    public async Task<UnsubscribeLinkDto?> HandleAsync(CreateUnsubscribeLink query, CancellationToken cancellationToken)
    {
        if (!await preferencesRepository.UserExistsAsync(query.UserId, cancellationToken))
        {
            return null;
        }

        // Reusable and not revoking: the link in every earlier e-mail keeps working until it expires.
        var token = await actionTokens.IssueReusableAsync(ActionTokenPurpose.Unsubscribe, query.UserId, cancellationToken)
                    ?? throw new InvalidOperationException("ActionTokens refused an unsubscribe token (check the Unsubscribe cooldown)");

        return new UnsubscribeLinkDto(AccountEmails.BuildLink(links.Value.UnsubscribeUrl, token.Token));
    }
}
