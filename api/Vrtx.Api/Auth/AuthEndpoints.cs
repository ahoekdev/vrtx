using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace Vrtx.Api.Auth;

public static class AuthEndpoints
{
    // Identity's endpoints (register, login, confirmEmail, ...) under /auth (ADR 0013).
    public static IEndpointRouteBuilder MapAuth(this IEndpointRouteBuilder app)
    {
        var auth = app.MapGroup("/auth").WithTags("Auth");
        auth.MapIdentityApi<IdentityUser<Guid>>()
            .Add(endpoint =>
            {
                if (endpoint is RouteEndpointBuilder { RoutePattern.RawText: "/auth/register" })
                {
                    endpoint.FilterFactories.Add((_, next) => async context => KeyErrorsByField(await next(context)));
                }
            });
        // Identity's endpoints have no logout (ADR 0020). Ending no session is fine too, so it needs no authorization.
        auth.MapPost("/logout", async (SignInManager<IdentityUser<Guid>> signIn) =>
        {
            await signIn.SignOutAsync();
            return TypedResults.NoContent();
        });
        return app;
    }

    // Identity keys a failed register's errors by code ({ "DuplicateUserName": [...] }); clients key them by the
    // request's field ({ "email": [...] }), as ASP.NET's own validation does. Codes for no field keep their key.
    private static object? KeyErrorsByField(object? result) =>
        result is INestedHttpResult { Result: ValidationProblem problem }
            ? TypedResults.ValidationProblem(problem.ProblemDetails.Errors
                .GroupBy(error => FieldOf(error.Key), error => error.Value)
                .ToDictionary(field => field.Key, field => field.SelectMany(messages => messages).ToArray()))
            : result;

    // Identity names each error code after the IdentityErrorDescriber method that creates it. Only length is a password
    // rule (AuthServices, ADR 0013); a composition rule turned back on would show its code as a form-level error.
    private static string FieldOf(string code) => code switch
    {
        nameof(IdentityErrorDescriber.DuplicateUserName)
            or nameof(IdentityErrorDescriber.DuplicateEmail)
            or nameof(IdentityErrorDescriber.InvalidUserName)
            or nameof(IdentityErrorDescriber.InvalidEmail) => "email",
        nameof(IdentityErrorDescriber.PasswordTooShort) => "password",
        _ => code,
    };
}
