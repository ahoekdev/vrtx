using Microsoft.AspNetCore.Identity;
using Resend;

namespace Vrtx.Api.Email;

public static class EmailServices
{
    // Resend in production, SMTP (Mailpit) locally (ADR 0012). validateOnStart is false only for build-time OpenAPI generation.
    public static IServiceCollection AddEmail(this IServiceCollection services, IConfiguration config, bool validateOnStart)
    {
        var email = services.AddOptions<EmailOptions>().BindConfiguration("Email").ValidateDataAnnotations();
        var web = services.AddOptions<WebOptions>().BindConfiguration("Web").ValidateDataAnnotations();

        var resendKey = config["Resend:ApiKey"];
        if (!string.IsNullOrEmpty(resendKey))
        {
            services.AddResend(o => o.ApiToken = resendKey);
            services.AddTransient<IEmailSender<IdentityUser<Guid>>, ResendEmailSender>();
        }
        else if (!string.IsNullOrEmpty(config["Smtp:Host"]))
        {
            var smtp = services.AddOptions<SmtpOptions>().BindConfiguration("Smtp").ValidateDataAnnotations();
            if (validateOnStart) smtp.ValidateOnStart();
            services.AddSingleton<IEmailSender<IdentityUser<Guid>>, SmtpEmailSender>();
        }
        else if (validateOnStart)
            throw new InvalidOperationException("No email delivery: set Resend:ApiKey (production) or Smtp:Host (local) (ADR 0012).");

        if (validateOnStart)
        {
            email.ValidateOnStart();
            web.ValidateOnStart();
        }
        return services;
    }
}
