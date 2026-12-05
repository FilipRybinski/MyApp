using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ActionTokens.Infrastructure.DAL.Migrations;

/// <inheritdoc />
public partial class _20261205110810_Initial : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "ActionTokens",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Purpose = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                SubjectId = table.Column<Guid>(type: "uuid", nullable: false),
                TokenHash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                ExpiresAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false),
                MaxUses = table.Column<int>(type: "integer", nullable: true),
                UseCount = table.Column<int>(type: "integer", nullable: false),
                RevokedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_ActionTokens", x => x.Id);
            });

        migrationBuilder.CreateIndex(
            name: "IX_ActionTokens_ExpiresAt",
            table: "ActionTokens",
            column: "ExpiresAt");

        migrationBuilder.CreateIndex(
            name: "IX_ActionTokens_SubjectId_Purpose_CreatedAt",
            table: "ActionTokens",
            columns: new[] { "SubjectId", "Purpose", "CreatedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_ActionTokens_TokenHash",
            table: "ActionTokens",
            column: "TokenHash",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "ActionTokens");
    }
}
