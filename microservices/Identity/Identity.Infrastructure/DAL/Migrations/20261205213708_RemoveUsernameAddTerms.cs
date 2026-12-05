using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Identity.Infrastructure.DAL.Migrations;

/// <inheritdoc />
public partial class _20261205213708_RemoveUsernameAddTerms : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Sign-up has no username any more (the form has only name, e-mail, password and consent).
        // Existing accounts keep TermsAcceptedAt/TermsVersion null: their consent was never recorded.
        migrationBuilder.DropIndex(
            name: "IX_Identities_Username",
            table: "Identities");

        migrationBuilder.DropColumn(
            name: "Username",
            table: "Identities");

        migrationBuilder.AddColumn<DateTime>(
            name: "TermsAcceptedAt",
            table: "Identities",
            type: "timestamp without time zone",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "TermsVersion",
            table: "Identities",
            type: "character varying(32)",
            maxLength: 32,
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "TermsAcceptedAt",
            table: "Identities");

        migrationBuilder.DropColumn(
            name: "TermsVersion",
            table: "Identities");

        migrationBuilder.AddColumn<string>(
            name: "Username",
            table: "Identities",
            type: "text",
            nullable: false,
            defaultValue: "");

        // The old values are gone; the (unique) e-mail keeps the unique index below satisfiable.
        migrationBuilder.Sql("""UPDATE "Identities" SET "Username" = "Email";""");

        migrationBuilder.CreateIndex(
            name: "IX_Identities_Username",
            table: "Identities",
            column: "Username",
            unique: true);
    }
}
