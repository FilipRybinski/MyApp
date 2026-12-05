using ActionTokens.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ActionTokens.Infrastructure.DAL.Configurations;

internal sealed class ActionTokenConfiguration : IEntityTypeConfiguration<ActionToken>
{
    public void Configure(EntityTypeBuilder<ActionToken> builder)
    {
        builder.Property(t => t.Id).ValueGeneratedNever();
        builder.Property(t => t.Purpose).HasConversion<string>().HasMaxLength(64);
        builder.Property(t => t.TokenHash).HasMaxLength(64).IsRequired();

        // Tokens are looked up by hash; 256-bit random values never collide, the index makes it explicit.
        builder.HasIndex(t => t.TokenHash).IsUnique();

        // Cooldown and revoking look at the subject's tokens for one purpose.
        builder.HasIndex(t => new { t.SubjectId, t.Purpose, t.CreatedAt });

        // The cleanup deletes by expiry.
        builder.HasIndex(t => t.ExpiresAt);
    }
}
