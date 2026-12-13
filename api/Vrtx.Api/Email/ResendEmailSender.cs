using Resend;

namespace Vrtx.Api.Email;

// Resend's .NET SDK, used in production (ADR 0011). It throws on an error response.
public class ResendEmailSender(IResend resend, IConfiguration config) : EmailSender(config)
{
    protected override Task SendAsync(string to, string subject, string text) =>
        resend.EmailSendAsync(new EmailMessage { From = From, To = to, Subject = subject, TextBody = text });
}
