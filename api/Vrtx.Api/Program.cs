using Microsoft.EntityFrameworkCore;
using Vrtx.Api;
using Vrtx.Api.Auth;
using Vrtx.Api.Email;
using Vrtx.Api.Lodges;

var builder = WebApplication.CreateBuilder(args);
var generatingOpenApi = IsGeneratingOpenApi();

builder.Services.AddDbContext<AppDb>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Default")).UseSnakeCaseNamingConvention());
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks().AddDbContextCheck<AppDb>();
builder.Services.AddAuth();
builder.Services.AddEmail(builder.Configuration, validateOnStart: !generatingOpenApi);

var app = builder.Build();

if (!generatingOpenApi)
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AppDb>().Database.MigrateAsync();
}

app.MapHealthChecks("/health");
app.MapLodges();
app.MapAuth();

app.Run();

// Build-time OpenAPI generation (ADR 0007) runs this file without a database or email settings, so startup skips the checks
// on both. The check is Microsoft's: https://learn.microsoft.com/aspnet/core/fundamentals/openapi/aspnetcore-openapi
// ("Customize runtime behavior during build-time document generation").
static bool IsGeneratingOpenApi() =>
    System.Reflection.Assembly.GetEntryAssembly()?.GetName().Name == "GetDocument.Insider";
