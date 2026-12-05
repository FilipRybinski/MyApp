using Identity.Core.DTO;
using Shared.Core.Abstractions;

namespace Identity.Application.Queries.CreateUnsubscribeLink;

/// <summary>Internal: a link that turns off e-mail notifications of <paramref name="UserId"/>. Null when the user does not exist.</summary>
public sealed record CreateUnsubscribeLink(Guid UserId) : IQuery<UnsubscribeLinkDto?>;
