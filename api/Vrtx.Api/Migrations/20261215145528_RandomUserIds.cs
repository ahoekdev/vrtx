using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Vrtx.Api.Migrations
{
    /// <inheritdoc />
    public partial class RandomUserIds : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<Guid>(
                name: "id",
                table: "asp_net_users",
                type: "uuid",
                nullable: false,
                defaultValueSql: "uuidv4()",
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldDefaultValueSql: "uuidv7()");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<Guid>(
                name: "id",
                table: "asp_net_users",
                type: "uuid",
                nullable: false,
                defaultValueSql: "uuidv7()",
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldDefaultValueSql: "uuidv4()");
        }
    }
}
