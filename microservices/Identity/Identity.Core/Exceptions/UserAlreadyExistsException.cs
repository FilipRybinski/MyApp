using Shared.Core.Exceptions;

namespace Identity.Core.Exceptions;

/// <summary>Two sign-ups with the same e-mail or username raced past validation; the unique index stopped the second.</summary>
public sealed class UserAlreadyExistsException() : CustomException("This email or username is already in use");
