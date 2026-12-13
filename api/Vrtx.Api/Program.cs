using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Resend;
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

// Passwords: length over composition rules (ADR 0013).
builder.Services.AddAuthorization();
builder.Services.AddIdentityApiEndpoints<IdentityUser<Guid>>(o =>
    {
        o.Password.RequiredLength = 12;
        o.Password.RequireDigit = false;
        o.Password.RequireLowercase = false;
        o.Password.RequireUppercase = false;
        o.Password.RequireNonAlphanumeric = false;
        o.SignIn.RequireConfirmedEmail = true;
    })
    .AddEntityFrameworkStores<AppDb>();

// Resend in production, SMTP (Mailpit) locally (ADR 0012). The other email settings are checked on startup.
var emailOptions = builder.Services.AddOptions<EmailOptions>().BindConfiguration("Email").ValidateDataAnnotations();
var webOptions = builder.Services.AddOptions<WebOptions>().BindConfiguration("Web").ValidateDataAnnotations();
if (!generatingOpenApi)
{
    emailOptions.ValidateOnStart();
    webOptions.ValidateOnStart();
}
builder.Services.AddOptions<SmtpOptions>().BindConfiguration("Smtp");
var resendConfigured = !string.IsNullOrEmpty(builder.Configuration["Resend:ApiKey"]);
var smtpConfigured = !string.IsNullOrEmpty(builder.Configuration["Smtp:Host"]);
if (resendConfigured)
{
    builder.Services.AddResend(o => o.ApiToken = builder.Configuration["Resend:ApiKey"]!);
    builder.Services.AddTransient<IEmailSender<IdentityUser<Guid>>, ResendEmailSender>();
}
else if (smtpConfigured) builder.Services.AddSingleton<IEmailSender<IdentityUser<Guid>>, SmtpEmailSender>();

var app = builder.Build();

if (!generatingOpenApi)
{
    if (!resendConfigured && !smtpConfigured)
        throw new InvalidOperationException("No email delivery: set Resend:ApiKey (production) or Smtp:Host (local) (ADR 0012).");

    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AppDb>().Database.MigrateAsync();
}

app.MapHealthChecks("/health");
app.MapLodges();
app.MapAuth();

app.Run();
