using Microsoft.AspNetCore.Http.HttpResults;
using MimeKit;
using Vrtx.Api.Email;

namespace Vrtx.Api.Auth;

public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuth(this IEndpointRouteBuilder app)
    {
        var auth = app.MapGroup("/auth").WithTags("Auth");

        // shortcut: only sends the confirmation email (a link to the homepage, no token); no user is stored yet. Real registration and confirmation come with login.
        auth.MapPost("/register", async Task<Results<Accepted, ValidationProblem, ProblemHttpResult>> (
            RegisterRequest req, IEmailSender sender, IConfiguration config, CancellationToken ct) =>
        {
            if (string.IsNullOrWhiteSpace(req.Email) || !MailboxAddress.TryParse(req.Email, out var to) || !to.Address.Contains('@'))
                return TypedResults.ValidationProblem(
                    new Dictionary<string, string[]> { ["email"] = ["Enter a valid email address."] }, detail: "Enter a valid email address.");

            // Only Development configures SMTP (ADR 0011); elsewhere this endpoint is off.
            var baseUrl = config["Web:BaseUrl"];
            if (string.IsNullOrEmpty(config["Smtp:Host"]) || string.IsNullOrEmpty(baseUrl))
                return TypedResults.Problem("Email is not available right now.", statusCode: StatusCodes.Status503ServiceUnavailable);

            var message = new MimeMessage { Subject = "Confirm your email address" };
            message.To.Add(to);
            message.Body = new TextPart("plain")
            {
                Text = $"""
                    Please confirm your email address by visiting:
                    {baseUrl.TrimEnd('/')}/

                    If you didn't request this, you can ignore this email.
                    """,
            };
            await sender.SendAsync(message, ct);
            return TypedResults.Accepted((string?)null);
        }).ProducesProblem(StatusCodes.Status503ServiceUnavailable);
        return app;
    }
}
