using MassTransit;
using Microsoft.EntityFrameworkCore;

namespace Mailer.Infrastructure.DAL.Context;

internal sealed class MailerDbContext(DbContextOptions<MailerDbContext> dbContextOptions) : DbContext(dbContextOptions)
{
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.AddInboxStateEntity();
        modelBuilder.AddOutboxMessageEntity();
        modelBuilder.AddOutboxStateEntity();
    }
}