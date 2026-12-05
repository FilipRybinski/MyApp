using Shared.Core.Exceptions;

namespace Identity.Core.Exceptions;

public sealed class InvalidCredentialsException() : CustomException("Invalid Credentials");
