using MassTransit;
using Microsoft.EntityFrameworkCore;
using Notification.Core.Entities;

namespace Notification.Infrastructure.DAL.Context;

internal sealed class NotificationDbContext(DbContextOptions<NotificationDbContext> options) : DbContext(options)
{
    public DbSet<NotificationItem> Notifications => Set<NotificationItem>();
    public DbSet<NotificationState> NotificationStates => Set<NotificationState>();
    public DbSet<NotificationEmailThrottle> NotificationEmailThrottles => Set<NotificationEmailThrottle>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(GetType().Assembly);

        // MassTransit transactional outbox (outgoing RabbitMQ messages) and inbox (duplicate detection).
        modelBuilder.AddInboxStateEntity();
        modelBuilder.AddOutboxMessageEntity();
        modelBuilder.AddOutboxStateEntity();
    }
}
