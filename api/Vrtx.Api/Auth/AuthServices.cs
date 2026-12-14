using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.Extensions.Options;
using Microsoft.OpenApi;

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
        // Identity's RegisterRequest carries no validation attributes, so the spec gets its rules here, for the web app's
        // generated Zod schema (ADR 0007).
        services.ConfigureAll<OpenApiOptions>(o => o.AddSchemaTransformer((schema, context, _) =>
        {
            if (context.JsonTypeInfo.Type == typeof(RegisterRequest) && schema.Properties is { } properties)
            {
                var password = context.ApplicationServices.GetRequiredService<IOptions<IdentityOptions>>().Value.Password;
                ((OpenApiSchema)properties["email"]).Format = "email";
                ((OpenApiSchema)properties["password"]).MinLength = password.RequiredLength;
            }
            return Task.CompletedTask;
        }));
        return services;
    }
}
