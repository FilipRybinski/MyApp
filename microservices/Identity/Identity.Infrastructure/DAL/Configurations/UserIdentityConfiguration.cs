using Identity.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Identity.Infrastructure.DAL.Configurations;

internal sealed class UserIdentityConfiguration : IEntityTypeConfiguration<_Identity>
{
    public void Configure(EntityTypeBuilder<_Identity> builder)
    {
        // Ids are generated in code (Guid v7), never by the database.
        builder.Property(i => i.Id).ValueGeneratedNever();

        // Sign-in and the "already in use" check look users up by e-mail; the unique index makes
        // those lookups index scans and stops duplicates from concurrent sign-ups.
        builder.HasIndex(i => i.Email).IsUnique();

        builder.Property(i => i.TermsVersion).HasMaxLength(32);

        // Deleting a role must not delete its users.
        builder.HasOne(i => i.Role)
            .WithMany(r => r.Identities)
            .HasForeignKey(i => i.RoleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
