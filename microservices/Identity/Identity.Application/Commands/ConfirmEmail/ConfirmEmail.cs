using Shared.Core.Abstractions;

namespace Identity.Application.Commands.ConfirmEmail;

/// <summary>Confirms the e-mail address with the token from the confirmation link.</summary>
public sealed record ConfirmEmail(string Token) : ICommand;
