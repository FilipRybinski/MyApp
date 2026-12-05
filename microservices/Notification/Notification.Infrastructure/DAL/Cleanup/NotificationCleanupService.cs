using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Notification.Core.Configuration;
using Notification.Core.Repositories;

namespace Notification.Infrastructure.DAL.Cleanup;

/// <summary>Periodically removes expired notifications and personal ones deleted long ago.</summary>
internal sealed class NotificationCleanupService(
    IServiceProvider serviceProvider,
    IOptions<NotificationConfiguration> options,
    TimeProvider timeProvider,
    ILogger<NotificationCleanupService> logger) : BackgroundService
{
    private static readonly TimeSpan StartupDelay = TimeSpan.FromMinutes(1);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            await Task.Delay(StartupDelay, timeProvider, stoppingToken);
            using var timer = new PeriodicTimer(options.Value.CleanupInterval, timeProvider);
            do
            {
                await PurgeAsync(stoppingToken);
            } while (await timer.WaitForNextTickAsync(stoppingToken));
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            // Shutting down.
        }
    }

    private async Task PurgeAsync(CancellationToken cancellationToken)
    {
        try
        {
            await using var scope = serviceProvider.CreateAsyncScope();
            var repository = scope.ServiceProvider.GetRequiredService<INotificationRepository>();
            var now = timeProvider.GetUtcNow().UtcDateTime;
            var removed = await repository.PurgeAsync(now, now - options.Value.DeletedRetention, cancellationToken);
            if (removed > 0)
            {
                logger.LogInformation("Notification cleanup removed {Count} notifications", removed);
            }
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            logger.LogError(exception, "Notification cleanup failed, next attempt in {Interval}", options.Value.CleanupInterval);
        }
    }
}
