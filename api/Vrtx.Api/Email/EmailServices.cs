using Microsoft.AspNetCore.Identity;
using Resend;

namespace Vrtx.Api.Email;

public static class EmailServices
{
    // SMTP (Mailpit) in Development, Resend everywhere else (ADR 0012). Missing settings stop startup.
    // validate is false only for build-time OpenAPI generation, which has no email settings.
    public static IHostApplicationBuilder AddEmail(this IHostApplicationBuilder builder, bool validate)
    {
        var services = builder.Services;
        void Bind<T>(string section) where T : class
        {
            var options = services.AddOptions<T>().BindConfiguration(section);
            if (validate) options.ValidateDataAnnotations().ValidateOnStart();
        }

        Bind<EmailOptions>("Email");
        Bind<WebOptions>("Web");

        if (builder.Environment.IsDevelopment())
        {
            Bind<SmtpOptions>("Smtp");
            services.AddSingleton<IEmailSender<IdentityUser<Guid>>, SmtpEmailSender>();
        }
        else
        {
            services.AddResend(o => o.ApiToken = builder.Configuration["Resend:ApiKey"]!);
            if (validate)
                services.AddOptions<ResendClientOptions>()
                    .Validate(o => !string.IsNullOrEmpty(o.ApiToken), "Resend:ApiKey is required.").ValidateOnStart();
            services.AddTransient<IEmailSender<IdentityUser<Guid>>, ResendEmailSender>();
        }
        return builder;
    }
}
