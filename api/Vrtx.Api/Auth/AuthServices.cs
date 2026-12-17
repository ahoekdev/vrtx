using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.OpenApi;

namespace Vrtx.Api.Auth;

public static class AuthServices
{
    // Identity with passwords: length over composition rules; 15 since MFA is optional (ADR 0013).
    public static IServiceCollection AddAuth(this IServiceCollection services)
    {
        services.AddAuthorization();
        services.AddIdentityApiEndpoints<IdentityUser<Guid>>(o =>
            {
                o.Password.RequiredLength = 15;
                o.Password.RequireDigit = false;
                o.Password.RequireLowercase = false;
                o.Password.RequireUppercase = false;
                o.Password.RequireNonAlphanumeric = false;
                o.SignIn.RequireConfirmedEmail = true;
            })
            .AddEntityFrameworkStores<AppDb>();
        services.ConfigureApplicationCookie(o =>
        {
            // Identity's default, pinned because the web reads it (web/lib/api/session-cookie.ts, ADR 0020).
            o.Cookie.Name = ".AspNetCore.Identity.Application";
            // Railway's private network reaches the API over plain HTTP, so the default (SameAsRequest) would drop Secure (ADR 0020).
            o.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        });
        services.ConfigureAll<OpenApiOptions>(o => o.AddSchemaTransformer<RegisterRequestSchemaTransformer>());
        return services;
    }
}
