using System.Net;

namespace InternalClient.DTO;

public sealed class InternalClientResponse<T> where T : class
{
    public HttpResponseMessage HttpResponse { get; set; }
    public T? DeserializedResponseBody { get; set; }
}