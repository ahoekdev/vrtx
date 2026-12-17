using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.OpenApi;

namespace Vrtx.Api.Auth;

public static class AuthServices
{
    // Identity with passwords: length over composition rules (ADR 0013).
    public static IServiceCollection AddAuth(this IServiceCollection services)
    {
        services.AddAuthorization();
        services.AddIdentityApiEndpoints<IdentityUser<Guid>>(o =>
            {
                o.Password.RequiredLength = 12;
                o.Password.RequireDigit = false;
                o.Password.RequireLowercase = false;
                o.Password.RequireUppercase = false;
                o.Password.RequireNonAlphanumeric = false;
                o.SignIn.RequireConfirmedEmail = true;
            })
            .AddEntityFrameworkStores<AppDb>();
        services.ConfigureApplicationCookie(o =>
        {
            // The web reads this name to skip the API when there's no session (web/lib/api/session-cookie.ts, ADR 0020). It's
            // Identity's default, stated so a framework change can't rename it under the web.
            o.Cookie.Name = ".AspNetCore.Identity.Application";
            // Railway's private network reaches the API over plain HTTP, so the default (SameAsRequest) would drop Secure (ADR 0020).
            o.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        });
        services.ConfigureAll<OpenApiOptions>(o => o.AddSchemaTransformer<RegisterRequestSchemaTransformer>());
        return services;
    }
}
