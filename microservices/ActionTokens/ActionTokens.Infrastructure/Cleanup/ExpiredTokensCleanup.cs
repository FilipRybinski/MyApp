using ActionTokens.Core.Configuration;
using ActionTokens.Core.Repositories;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace ActionTokens.Infrastructure.Cleanup;

/// <summary>Deletes tokens that expired more than <see cref="ActionTokensConfiguration.RetainExpiredFor"/> ago.</summary>
internal sealed class ExpiredTokensCleanup(
    IServiceProvider serviceProvider,
    IOptions<ActionTokensConfiguration> options,
    TimeProvider timeProvider,
    ILogger<ExpiredTokensCleanup> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(options.Value.CleanupInterval, timeProvider);
        do
        {
            try
            {
                await using var scope = serviceProvider.CreateAsyncScope();
                var repository = scope.ServiceProvider.GetRequiredService<IActionTokenRepository>();
                var before = timeProvider.GetUtcNow().UtcDateTime - options.Value.RetainExpiredFor;
                var deleted = await repository.DeleteExpiredAsync(before, stoppingToken);
                if (deleted > 0)
                {
                    logger.LogInformation("Deleted {Count} expired action tokens", deleted);
                }
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                return;
            }
            catch (Exception exception)
            {
                // The next tick tries again; a failed cleanup only leaves old rows a bit longer.
                logger.LogWarning(exception, "Expired action tokens cleanup failed");
            }
        } while (await WaitForNextTickAsync(timer, stoppingToken));
    }

    private static async Task<bool> WaitForNextTickAsync(PeriodicTimer timer, CancellationToken stoppingToken)
    {
        try
        {
            return await timer.WaitForNextTickAsync(stoppingToken);
        }
        catch (OperationCanceledException)
        {
            return false;
        }
    }
}
