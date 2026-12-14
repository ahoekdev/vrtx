using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;

namespace Vrtx.Api.Auth;

public static class AuthEndpoints
{
    // Identity's endpoints (register, login, confirmEmail, ...) under /auth (ADR 0013).
    public static IEndpointRouteBuilder MapAuth(this IEndpointRouteBuilder app)
    {
        app.MapGroup("/auth").WithTags("Auth").MapIdentityApi<IdentityUser<Guid>>()
            .Add(endpoint =>
            {
                if (endpoint is RouteEndpointBuilder { RoutePattern.RawText: "/auth/register" })
                    endpoint.FilterFactories.Add((_, next) => async context => KeyErrorsByField(await next(context)));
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

    private static string FieldOf(string code) => code switch
    {
        "DuplicateUserName" or "DuplicateEmail" or "InvalidEmail" or "InvalidUserName" => "email",
        _ when code.StartsWith("Password", StringComparison.Ordinal) => "password",
        _ => code,
    };
}
