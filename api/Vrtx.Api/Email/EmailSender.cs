using System.Net;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace Vrtx.Api.Email;

// The emails Identity sends, as plain text and as HTML with links as anchors; subclasses only deliver them (ADR 0012).
public abstract class EmailSender(IOptions<EmailOptions> email, IOptions<WebOptions> web) : IEmailSender<IdentityUser<Guid>>
{
    protected string From => email.Value.From;

    // The HTML part carries the same content; values in it are HTML-encoded.
    protected abstract Task SendAsync(string to, string subject, string text, string html);

    public Task SendConfirmationLinkAsync(IdentityUser<Guid> user, string email, string confirmationLink)
    {
        // Identity's link points at its own endpoint on the private API: /auth/confirmEmail?userId=…&code=…, plus &changedEmail=…
        // after an address change. People can't reach the API, so the email links to the web's /confirm page with that same query,
        // and the page passes it on to the API. Identity HTML-encodes the link; decode it first.
        var query = new Uri(WebUtility.HtmlDecode(confirmationLink)).Query;
        var link = $"{web.Value.BaseUrl.TrimEnd('/')}/confirm{query}";
        return SendAsync(email, "Confirm your email address", $"""
            Please confirm your email address by visiting:
            {link}

            If you didn't create an account, you can ignore this email.
            """, $"""
            <p>Please confirm your email address:</p>
            <p><a href="{WebUtility.HtmlEncode(link)}">Confirm your email address</a></p>
            <p>If you didn't create an account, you can ignore this email.</p>
            """);
    }

    public Task SendPasswordResetCodeAsync(IdentityUser<Guid> user, string email, string resetCode)
    {
        var code = WebUtility.HtmlDecode(resetCode);
        return SendAsync(email, "Reset your password", $"""
            Your password reset code is:
            {code}

            If you didn't ask to reset your password, you can ignore this email.
            """, $"""
            <p>Your password reset code is:</p>
            <p><strong>{WebUtility.HtmlEncode(code)}</strong></p>
            <p>If you didn't ask to reset your password, you can ignore this email.</p>
            """);
    }

    // MapIdentityApi sends reset codes, not links; this is here because the interface requires it.
    public Task SendPasswordResetLinkAsync(IdentityUser<Guid> user, string email, string resetLink)
    {
        var link = WebUtility.HtmlDecode(resetLink);
        return SendAsync(email, "Reset your password", $"Reset your password by visiting:\n{link}",
            $"""<p><a href="{WebUtility.HtmlEncode(link)}">Reset your password</a></p>""");
    }
}
