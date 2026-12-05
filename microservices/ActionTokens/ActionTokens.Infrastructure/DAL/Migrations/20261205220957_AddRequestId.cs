using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ActionTokens.Infrastructure.DAL.Migrations;

/// <inheritdoc />
public partial class _20261205220957_AddRequestId : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<Guid>(
            name: "RequestId",
            table: "ActionTokens",
            type: "uuid",
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "RequestId",
            table: "ActionTokens");
    }
}
