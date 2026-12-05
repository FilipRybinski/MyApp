using System.Buffers;
using System.IO.Pipelines;
using Microsoft.AspNetCore.OutputCaching;

namespace Gateway.Api.Caching;

/// <summary>
/// Wraps the real cache store (Redis) so that a cache failure never fails a request: an error is logged,
/// the request goes to the service as if the cache were empty, and the cache is skipped for
/// <see cref="OutputCacheConfiguration.FailureCooldown"/>, so requests do not wait on Redis timeouts.
/// </summary>
internal sealed class ResilientOutputCacheStore(
    IOutputCacheStore inner,
    OutputCacheConfiguration configuration,
    TimeProvider timeProvider,
    ILogger<ResilientOutputCacheStore> logger)
    : IOutputCacheBufferStore, IAsyncDisposable
{
    private long _bypassUntil;

    public async ValueTask<byte[]?> GetAsync(string key, CancellationToken cancellationToken)
    {
        if (IsBypassed())
        {
            return null;
        }

        try
        {
            return await inner.GetAsync(key, cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            Trip(exception);
            return null;
        }
    }

    public async ValueTask<bool> TryGetAsync(string key, PipeWriter destination, CancellationToken cancellationToken)
    {
        if (IsBypassed())
        {
            return false;
        }

        try
        {
            if (inner is IOutputCacheBufferStore bufferStore)
            {
                return await bufferStore.TryGetAsync(key, destination, cancellationToken);
            }

            var value = await inner.GetAsync(key, cancellationToken);
            if (value is null)
            {
                return false;
            }

            await destination.WriteAsync(value, cancellationToken);
            return true;
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            Trip(exception);
            return false;
        }
    }

    public async ValueTask SetAsync(string key, byte[] value, string[]? tags, TimeSpan validFor,
        CancellationToken cancellationToken)
    {
        if (IsBypassed())
        {
            return;
        }

        try
        {
            await inner.SetAsync(key, value, tags, validFor, cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            Trip(exception);
        }
    }

    public async ValueTask SetAsync(string key, ReadOnlySequence<byte> value, ReadOnlyMemory<string> tags,
        TimeSpan validFor, CancellationToken cancellationToken)
    {
        if (IsBypassed())
        {
            return;
        }

        try
        {
            if (inner is IOutputCacheBufferStore bufferStore)
            {
                await bufferStore.SetAsync(key, value, tags, validFor, cancellationToken);
            }
            else
            {
                await inner.SetAsync(key, value.ToArray(), tags.IsEmpty ? null : tags.ToArray(), validFor,
                    cancellationToken);
            }
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            Trip(exception);
        }
    }

    public async ValueTask EvictByTagAsync(string tag, CancellationToken cancellationToken)
    {
        // Eviction is not skipped during the cooldown: a stale entry is worse than a slow write.
        try
        {
            await inner.EvictByTagAsync(tag, cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            Trip(exception);
        }
    }

    public async ValueTask DisposeAsync()
    {
        switch (inner)
        {
            case IAsyncDisposable asyncDisposable:
                await asyncDisposable.DisposeAsync();
                break;
            case IDisposable disposable:
                disposable.Dispose();
                break;
        }
    }

    private bool IsBypassed() =>
        timeProvider.GetUtcNow().UtcTicks < Interlocked.Read(ref _bypassUntil);

    private void Trip(Exception exception)
    {
        var until = timeProvider.GetUtcNow().Add(configuration.FailureCooldown);
        Interlocked.Exchange(ref _bypassUntil, until.UtcTicks);
        logger.LogWarning(exception,
            "Response cache unavailable, requests bypass it until {BypassUntil:O}", until);
    }
}
