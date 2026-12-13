using System.Net;
using Microsoft.AspNetCore.Identity;

namespace Vrtx.Api.Email;

// The emails Identity sends; subclasses only deliver them (ADR 0011).
public abstract class EmailSender(IConfiguration config) : IEmailSender<IdentityUser<Guid>>
{
    protected IConfiguration Config => config;
    protected string From => config["Email:From"]!;

    protected abstract Task SendAsync(string to, string subject, string text);

    public Task SendConfirmationLinkAsync(IdentityUser<Guid> user, string email, string confirmationLink)
    {
        // Identity links to the private API and HTML-encodes it; send people to the web's /confirm page with the same query.
        var query = new Uri(WebUtility.HtmlDecode(confirmationLink)).Query;
        return SendAsync(email, "Confirm your email address", $"""
            Please confirm your email address by visiting:
            {config["Web:BaseUrl"]!.TrimEnd('/')}/confirm{query}

            If you didn't create an account, you can ignore this email.
            """);
    }

    public Task SendPasswordResetCodeAsync(IdentityUser<Guid> user, string email, string resetCode) =>
        SendAsync(email, "Reset your password", $"""
            Your password reset code is:
            {WebUtility.HtmlDecode(resetCode)}

            If you didn't ask to reset your password, you can ignore this email.
            """);

    // MapIdentityApi sends reset codes, not links; this is here because the interface requires it.
    public Task SendPasswordResetLinkAsync(IdentityUser<Guid> user, string email, string resetLink) =>
        SendAsync(email, "Reset your password", $"Reset your password by visiting:\n{WebUtility.HtmlDecode(resetLink)}");
}
