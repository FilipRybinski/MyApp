using Identity.Core.Entities;
using Identity.Core.Preferences;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Identity.Infrastructure.DAL.Configurations;

internal sealed class UserPreferencesConfiguration : IEntityTypeConfiguration<UserPreferences>
{
    private const int ValueMaxLength = 16;

    public void Configure(EntityTypeBuilder<UserPreferences> builder)
    {
        builder.ToTable("UserPreferences", table =>
        {
            // The database rejects values the application does not know, whoever writes them.
            table.HasCheckConstraint("CK_UserPreferences_Theme", """ "Theme" IN ('light', 'dark', 'system') """);
            table.HasCheckConstraint("CK_UserPreferences_Language", """ "Language" IN ('pl', 'en') """);
        });

        // 1–1: the user's id is both the primary key and the foreign key, so a user has at most one row.
        builder.HasKey(p => p.UserId);
        builder.Property(p => p.UserId).ValueGeneratedNever();

        builder.HasOne(p => p.User)
            .WithOne(u => u.Preferences)
            .HasForeignKey<UserPreferences>(p => p.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // Stored as the same text the API uses ("dark", "pl"), so the rows read well and survive enum reordering.
        builder.Property(p => p.Theme)
            .HasConversion(theme => PreferenceValues.ToValue(theme), value => PreferenceValues.ParseTheme(value))
            .HasMaxLength(ValueMaxLength);

        builder.Property(p => p.Language)
            .HasConversion(language => PreferenceValues.ToValue(language), value => PreferenceValues.ParseLanguage(value))
            .HasMaxLength(ValueMaxLength);
    }
}
