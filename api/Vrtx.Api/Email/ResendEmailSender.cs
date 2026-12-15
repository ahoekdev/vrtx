using Microsoft.Extensions.Options;
using Resend;

namespace Vrtx.Api.Email;

// Resend's .NET SDK, used in production (ADR 0012). It throws on an error response.
public class ResendEmailSender(IResend resend, IOptions<EmailOptions> email, IOptions<WebOptions> web)
    : EmailSender(email, web)
{
    // No TextBody: Resend generates the plain-text version from the HTML.
    protected override Task SendAsync(string to, string subject, string html) =>
        resend.EmailSendAsync(new EmailMessage { From = From, To = to, Subject = subject, HtmlBody = html });
}
