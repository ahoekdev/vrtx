using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Identity;
using Resend;

namespace Vrtx.Api.Email;

public static class EmailServices
{
    // SMTP (Mailpit) in Development, Resend everywhere else (ADR 0012). Missing settings stop startup.
    public static IHostApplicationBuilder AddEmail(this IHostApplicationBuilder builder)
    {
        var services = builder.Services;
        services.AddOptions<EmailOptions>().BindConfiguration("Email").ValidateDataAnnotations().ValidateOnStart();
        services.AddOptions<WebOptions>().BindConfiguration("Web").ValidateDataAnnotations().ValidateOnStart();
        // Renders the email templates (ADR 0016); thread-safe through its dispatcher.
        services.AddSingleton<HtmlRenderer>();

        if (builder.Environment.IsDevelopment())
        {
            services.AddOptions<SmtpOptions>().BindConfiguration("Smtp").ValidateDataAnnotations().ValidateOnStart();
            services.AddSingleton<IEmailSender<IdentityUser<Guid>>, SmtpEmailSender>();
        }
        else
        {
            services.AddResend(o => o.ApiToken = builder.Configuration["Resend:ApiKey"]!);
            services.AddOptions<ResendClientOptions>()
                .Validate(o => !string.IsNullOrEmpty(o.ApiToken), "Resend:ApiKey is required.").ValidateOnStart();
            services.AddTransient<IEmailSender<IdentityUser<Guid>>, ResendEmailSender>();
        }
        return builder;
    }
}
