using Shared.Core.Exceptions;

namespace ActionTokens.Core.Exceptions;

public sealed class InvalidActionTokenRequestException(string reason) : CustomException(reason);
