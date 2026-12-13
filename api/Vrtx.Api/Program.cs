using Microsoft.EntityFrameworkCore;
using Vrtx.Api;
using Vrtx.Api.Auth;
using Vrtx.Api.Email;
using Vrtx.Api.Lodges;

var builder = WebApplication.CreateBuilder(args);
// Build-time OpenAPI generation runs this file without a database or email settings; it skips the checks on both.
var generatingOpenApi = System.Reflection.Assembly.GetEntryAssembly()?.GetName().Name == "GetDocument.Insider";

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
