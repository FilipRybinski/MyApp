using Shared.Core.Abstractions;

namespace Identity.Application.Commands.ResetPassword;

/// <summary>Sets a new password with the token from the reset link.</summary>
public sealed record ResetPassword(string Token, string Password) : ICommand;
