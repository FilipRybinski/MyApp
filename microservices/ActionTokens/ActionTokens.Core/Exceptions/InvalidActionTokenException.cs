using Shared.Core.Exceptions;

namespace ActionTokens.Core.Exceptions;

public sealed class InvalidActionTokenException() : CustomException("The token is invalid, expired or already used");
