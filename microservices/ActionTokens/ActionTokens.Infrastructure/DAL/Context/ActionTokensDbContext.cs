using ActionTokens.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace ActionTokens.Infrastructure.DAL.Context;

internal sealed class ActionTokensDbContext(DbContextOptions<ActionTokensDbContext> options) : DbContext(options)
{
    public DbSet<ActionToken> ActionTokens => Set<ActionToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ActionTokensDbContext).Assembly);
}
