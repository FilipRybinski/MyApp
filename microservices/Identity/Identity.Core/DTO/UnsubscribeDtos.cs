namespace Identity.Core.DTO;

/// <summary>Link for <c>{{unsubscribe_url}}</c> in a notification e-mail.</summary>
public sealed record UnsubscribeLinkDto(string Url);

/// <summary>Result of turning e-mail notifications off from a link: the masked address, e.g. <c>a•••@przyklad.pl</c>.</summary>
public sealed record UnsubscribedDto(string MaskedEmail);
