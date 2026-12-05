using Identity.Core.Entities;
using MassTransit;
using Microsoft.EntityFrameworkCore;

namespace Identity.Infrastructure.DAL.Context;

internal sealed class IdentityDbContext(DbContextOptions<IdentityDbContext> dbContextOptions)
    : DbContext(dbContextOptions)
{
    public DbSet<_Identity> Identities { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<UserPreferences> UserPreferences { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(GetType().Assembly);

        // MassTransit transactional outbox (messages saved with the data change) and inbox (duplicate detection).
        modelBuilder.AddInboxStateEntity();
        modelBuilder.AddOutboxMessageEntity();
        modelBuilder.AddOutboxStateEntity();
    }
}