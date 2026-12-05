using Shared.Core.Exceptions;

namespace Identity.Core.Exceptions;

/// <summary>A confirmation or reset link whose token is unknown, expired or already used.</summary>
public sealed class InvalidAccountLinkException() : CustomException("The link is invalid or has expired");
