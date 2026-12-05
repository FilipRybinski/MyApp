using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Identity.Infrastructure.DAL.Migrations;

/// <inheritdoc />
public partial class _20261205160549_AddUserPreferences : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "UserPreferences",
            columns: table => new
            {
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                Theme = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                Language = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                EmailNotifications = table.Column<bool>(type: "boolean", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UserPreferences", x => x.UserId);
                table.CheckConstraint("CK_UserPreferences_Language", " \"Language\" IN ('pl', 'en') ");
                table.CheckConstraint("CK_UserPreferences_Theme", " \"Theme\" IN ('light', 'dark', 'system') ");
                table.ForeignKey(
                    name: "FK_UserPreferences_Identities_UserId",
                    column: x => x.UserId,
                    principalTable: "Identities",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        // Accounts created before preferences existed get the sign-up defaults (BACKEND-FR-TECH § 2.5);
        // their Accept-Language is unknown, so Polish.
        migrationBuilder.Sql("""
            INSERT INTO "UserPreferences" ("UserId", "Theme", "Language", "EmailNotifications", "UpdatedAt")
            SELECT "Id", 'dark', 'pl', TRUE, timezone('utc', now())
            FROM "Identities";
            """);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "UserPreferences");
    }
}
