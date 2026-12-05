namespace Shared.Core.Exceptions;

/// <summary>
/// An expected error that is shown to the client as <c>{ code, reason }</c>.
/// Defaults to HTTP 400 and a code made from the class name; a subclass can override both.
/// <c>reason</c> is translated into the request language: the message resources of the service
/// are searched for <see cref="MessageKey"/> (formatted with <see cref="MessageArgs"/>);
/// <see cref="Exception.Message"/> (English) is the fallback and goes to the logs.
/// </summary>
public abstract class CustomException : Exception
{
    protected CustomException(string message) : base(message)
    {
    }

    /// <summary>HTTP status of the response.</summary>
    public virtual int StatusCode => 400;

    /// <summary>Machine-readable code for the frontend (e.g. <c>NOT_FOUND</c>).</summary>
    public virtual string Code => GetType().Name.Replace("Exception", string.Empty);

    /// <summary>Resource key of the translated message; by default the class name without "Exception".</summary>
    public virtual string MessageKey => GetType().Name.Replace("Exception", string.Empty);

    /// <summary>Values for the <c>{0}</c>, <c>{1}</c> placeholders of the translated message.</summary>
    public virtual object[] MessageArgs => [];

    /// <summary>When set, sent as the <c>Retry-After</c> header (for 429 responses).</summary>
    public virtual TimeSpan? RetryAfter => null;
}
