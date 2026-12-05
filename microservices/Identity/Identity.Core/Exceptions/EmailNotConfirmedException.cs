using Shared.Core.Exceptions;

namespace Identity.Core.Exceptions;

/// <summary>Correct credentials, but the e-mail address is not confirmed yet.</summary>
public sealed class EmailNotConfirmedException() : CustomException("Confirm your e-mail address before signing in")
{
    public override int StatusCode => 403;
}
