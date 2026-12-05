using InternalClient.DTO;

namespace InternalClient.Requests;

/// <summary>
/// Sends HTTP requests to other internal services, signed with an internal service token.
/// </summary>
public interface IInternalRequestSender
{
    Task<InternalClientResponse<TResponse>> SendRequestAsync<TRequest, TResponse>(
        string url,
        HttpMethod method,
        CancellationToken cancellationToken,
        TRequest? body = default)
        where TRequest : class
        where TResponse : class;
}
