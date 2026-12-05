using Identity.Core.DTO;
using Shared.Core.Abstractions;

namespace Identity.Application.Commands.Unsubscribe;

/// <summary>Turns off e-mail notifications with the token from the link in a notification e-mail (no sign-in needed).</summary>
public sealed record Unsubscribe(string Token) : IQuery<UnsubscribedDto>;
