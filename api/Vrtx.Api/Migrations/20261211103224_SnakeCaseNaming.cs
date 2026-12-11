using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Vrtx.Api.Migrations
{
    /// <inheritdoc />
    public partial class SnakeCaseNaming : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_lodge",
                table: "lodge");

            migrationBuilder.AddPrimaryKey(
                name: "pk_lodge",
                table: "lodge",
                column: "id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "pk_lodge",
                table: "lodge");

            migrationBuilder.AddPrimaryKey(
                name: "PK_lodge",
                table: "lodge",
                column: "id");
        }
    }
}
