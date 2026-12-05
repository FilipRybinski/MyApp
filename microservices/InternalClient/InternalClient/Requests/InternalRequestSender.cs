using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using InternalClient.DTO;
using InternalClient.Exceptions;
using InternalClient.Tokens;
using Microsoft.Extensions.Logging;

namespace InternalClient.Requests;

internal sealed class InternalRequestSender(
    IInternalTokenFactory tokenFactory,
    HttpClient httpClient,
    ILogger<InternalRequestSender> logger) : IInternalRequestSender
{
    private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNameCaseInsensitive = true };

    public async Task<InternalClientResponse<TResponse>> SendRequestAsync<TRequest, TResponse>(
        string url,
        HttpMethod method,
        CancellationToken cancellationToken,
        TRequest? body = default)
        where TRequest : class
        where TResponse : class
    {
        try
        {
            using var request = new HttpRequestMessage(method, url);

            if (body is not null)
            {
                request.Content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");
            }

            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", tokenFactory.CreateToken());

            using var response = await httpClient.SendAsync(request, cancellationToken);

            var internalResponse = new InternalClientResponse<TResponse>
            {
                HttpResponse = response,
            };

            var responseContent = await response.Content.ReadAsStringAsync(cancellationToken);

            if (responseContent == string.Empty) return internalResponse;

            internalResponse.DeserializedResponseBody = JsonSerializer.Deserialize<TResponse>(responseContent, JsonOptions);
            return internalResponse;
        }
        catch (Exception e)
        {
            logger.LogWarning("Internal request failed: {ErrorMessage}", e.Message);
            throw new InternalClientException();
        }
    }
}
