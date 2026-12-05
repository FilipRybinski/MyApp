using Shared.Core.Abstractions;

namespace Identity.Application.Commands.ForgotPassword;

/// <summary>Sends a password reset link. The answer is the same whether the account exists or not.</summary>
public sealed record ForgotPassword(string Email) : ICommand;
