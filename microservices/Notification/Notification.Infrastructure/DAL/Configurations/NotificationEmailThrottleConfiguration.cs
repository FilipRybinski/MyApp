using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Notification.Core.Entities;

namespace Notification.Infrastructure.DAL.Configurations;

internal sealed class NotificationEmailThrottleConfiguration : IEntityTypeConfiguration<NotificationEmailThrottle>
{
    public void Configure(EntityTypeBuilder<NotificationEmailThrottle> builder)
    {
        builder.ToTable("NotificationEmailThrottles");
        builder.HasKey(t => t.UserId);
        builder.Property(t => t.UserId).ValueGeneratedNever();
    }
}
