using Shared.Core.Abstractions;

namespace Identity.Application.Commands.ResendConfirmationEmail;

/// <summary>Sends a new confirmation link. The answer is the same whether the account exists or not.</summary>
public sealed record ResendConfirmationEmail(string Email) : ICommand;
