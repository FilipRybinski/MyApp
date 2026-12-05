using Shared.Core.Exceptions;

namespace Identity.Core.Exceptions;

/// <summary>The request has no valid session cookie.</summary>
public sealed class UnauthenticatedException() : CustomException("You are not signed in")
{
    public override int StatusCode => 401;
}
