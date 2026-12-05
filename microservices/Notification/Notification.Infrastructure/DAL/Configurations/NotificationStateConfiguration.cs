using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Notification.Core.Entities;

namespace Notification.Infrastructure.DAL.Configurations;

internal sealed class NotificationStateConfiguration : IEntityTypeConfiguration<NotificationState>
{
    public void Configure(EntityTypeBuilder<NotificationState> builder)
    {
        builder.ToTable("NotificationStates");
        // One row per user and notification; also serves the EXISTS lookups of the list queries.
        builder.HasKey(s => new { s.UserId, s.NotificationId });
        builder.HasIndex(s => s.NotificationId);
    }
}
