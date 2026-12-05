using Shared.Core.Exceptions;

namespace Identity.Core.Exceptions;

/// <summary>The signed-in user no longer exists (the account was deleted while the session cookie was still valid).</summary>
public sealed class UserNotFoundException() : CustomException("The user does not exist")
{
    public override int StatusCode => 404;
}
