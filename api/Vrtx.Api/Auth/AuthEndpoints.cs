using Microsoft.AspNetCore.Identity;

namespace Vrtx.Api.Auth;

public static class AuthEndpoints
{
    // Identity's endpoints (register, login, confirmEmail, ...) under /auth (ADR 0012).
    public static IEndpointRouteBuilder MapAuth(this IEndpointRouteBuilder app)
    {
        app.MapGroup("/auth").WithTags("Auth").MapIdentityApi<IdentityUser<Guid>>();
        return app;
    }
}
