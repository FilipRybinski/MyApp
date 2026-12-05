using Shared.Core.Exceptions;

namespace InternalClient.Exceptions;

/// <summary>Another internal service could not be reached: the caller's request fails with 503, not 400.</summary>
internal sealed class InternalClientException() : CustomException("Failed to send a request to an internal service")
{
    public override int StatusCode => 503;
}
