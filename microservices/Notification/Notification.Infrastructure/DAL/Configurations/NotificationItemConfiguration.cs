using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Notification.Core.Entities;

namespace Notification.Infrastructure.DAL.Configurations;

internal sealed class NotificationItemConfiguration : IEntityTypeConfiguration<NotificationItem>
{
    public void Configure(EntityTypeBuilder<NotificationItem> builder)
    {
        builder.ToTable("Notifications");
        builder.Property(n => n.Id).ValueGeneratedNever();
        builder.Property(n => n.Type).HasConversion<string>().HasMaxLength(16);
        builder.Property(n => n.Audience).HasConversion<string>().HasMaxLength(16);
        builder.Property(n => n.Title).HasMaxLength(NotificationItem.TitleMaxLength);
        builder.Property(n => n.Text).HasMaxLength(NotificationItem.TextMaxLength);
        builder.Property(n => n.Link).HasMaxLength(NotificationItem.LinkMaxLength);
        builder.Property(n => n.SenderName).HasMaxLength(NotificationItem.SenderNameMaxLength);
        builder.Property(n => n.SenderInitials).HasMaxLength(NotificationItem.SenderInitialsMaxLength);

        // Lists: public feed and personal notifications, newest first.
        builder.HasIndex(n => new { n.Audience, n.CreatedAt });
        builder.HasIndex(n => new { n.RecipientId, n.CreatedAt });
        // Message limit per sender and hour.
        builder.HasIndex(n => new { n.SenderId, n.CreatedAt });
        // Cleanup of expired notifications.
        builder.HasIndex(n => n.ExpiresAt);

        builder.HasMany(n => n.States)
            .WithOne(s => s.Notification)
            .HasForeignKey(s => s.NotificationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
