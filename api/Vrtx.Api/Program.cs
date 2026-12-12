using Microsoft.EntityFrameworkCore;
using Vrtx.Api;
using Vrtx.Api.Auth;
using Vrtx.Api.Email;
using Vrtx.Api.Lodges;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<AppDb>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Default")).UseSnakeCaseNamingConvention());
builder.Services.AddOpenApi();
builder.Services.AddSingleton<IEmailSender, SmtpEmailSender>();
builder.Services.AddHealthChecks().AddDbContextCheck<AppDb>();

var app = builder.Build();

// Build-time OpenAPI generation runs this file without a database; skip migrating there.
if (System.Reflection.Assembly.GetEntryAssembly()?.GetName().Name != "GetDocument.Insider")
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AppDb>().Database.MigrateAsync();
}

app.MapHealthChecks("/health");
app.MapLodges();
app.MapAuth();

app.Run();
