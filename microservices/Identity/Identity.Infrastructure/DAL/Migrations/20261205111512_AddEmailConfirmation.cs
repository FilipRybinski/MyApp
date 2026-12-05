using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Identity.Infrastructure.DAL.Migrations;

/// <inheritdoc />
public partial class _20261205111512_AddEmailConfirmation : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTime>(
            name: "EmailConfirmedAt",
            table: "Identities",
            type: "timestamp without time zone",
            nullable: true);

        // Accounts from before e-mail confirmation existed keep working: they count as confirmed.
        migrationBuilder.Sql("""UPDATE "Identities" SET "EmailConfirmedAt" = "CreatedAt" WHERE "EmailConfirmedAt" IS NULL;""");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "EmailConfirmedAt",
            table: "Identities");
    }
}
