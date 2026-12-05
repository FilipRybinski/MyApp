using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Identity.Infrastructure.DAL.Migrations;

/// <inheritdoc />
public partial class IdentityIndexes : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // E-mails are compared case-insensitively from now on: store them trimmed and in lower case.
        // Stops with a clear message if two accounts differ only by letter case, instead of a failed index.
        migrationBuilder.Sql("""
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM "Identities"
                    GROUP BY lower(trim("Email")) HAVING count(*) > 1
                ) THEN
                    RAISE EXCEPTION 'Identities: some e-mail addresses differ only by letter case; merge those accounts before this migration';
                END IF;
            END $$;
            UPDATE "Identities" SET "Email" = lower(trim("Email")) WHERE "Email" <> lower(trim("Email"));
            """);

        migrationBuilder.DropForeignKey(
            name: "FK_Identities_Roles_RoleId",
            table: "Identities");

        migrationBuilder.CreateIndex(
            name: "IX_Roles_Name",
            table: "Roles",
            column: "Name",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Identities_Email",
            table: "Identities",
            column: "Email",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Identities_Username",
            table: "Identities",
            column: "Username",
            unique: true);

        migrationBuilder.AddForeignKey(
            name: "FK_Identities_Roles_RoleId",
            table: "Identities",
            column: "RoleId",
            principalTable: "Roles",
            principalColumn: "Id",
            onDelete: ReferentialAction.Restrict);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Identities_Roles_RoleId",
            table: "Identities");

        migrationBuilder.DropIndex(
            name: "IX_Roles_Name",
            table: "Roles");

        migrationBuilder.DropIndex(
            name: "IX_Identities_Email",
            table: "Identities");

        migrationBuilder.DropIndex(
            name: "IX_Identities_Username",
            table: "Identities");

        migrationBuilder.AddForeignKey(
            name: "FK_Identities_Roles_RoleId",
            table: "Identities",
            column: "RoleId",
            principalTable: "Roles",
            principalColumn: "Id",
            onDelete: ReferentialAction.Cascade);
    }
}
