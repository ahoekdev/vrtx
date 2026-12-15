using Microsoft.AspNetCore.Authentication.Cookies;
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
        // Railway's private network reaches the API over plain HTTP, so the default (SameAsRequest) would drop Secure.
        // Development keeps it: Safari drops Secure cookies on http://localhost (ADR 0016).
        services.AddOptions<CookieAuthenticationOptions>(IdentityConstants.ApplicationScheme)
            .Configure<IHostEnvironment>((o, env) =>
                o.Cookie.SecurePolicy = env.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always);
        services.ConfigureAll<OpenApiOptions>(o => o.AddSchemaTransformer<RegisterRequestSchemaTransformer>());
        return services;
    }
}
