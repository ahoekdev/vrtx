using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;

namespace Vrtx.Api.Email;

// SMTP with MailKit, used locally with Mailpit (ADR 0012). No credentials or TLS settings: Railway's Hobby plan blocks SMTP, so production uses Resend.
public class SmtpEmailSender(IOptions<SmtpOptions> smtpOptions, IOptions<EmailOptions> email, IOptions<WebOptions> web)
    : EmailSender(email, web)
{
    protected override async Task SendAsync(string to, string subject, string text, string html)
    {
        // Both parts as multipart/alternative: clients show the HTML, or the text if they don't render HTML.
        var body = new BodyBuilder { TextBody = text, HtmlBody = html }.ToMessageBody();
        var message = new MimeMessage { Subject = subject, Body = body };
        message.From.Add(MailboxAddress.Parse(From));
        message.To.Add(MailboxAddress.Parse(to));

        using var smtp = new SmtpClient();
        await smtp.ConnectAsync(smtpOptions.Value.Host, smtpOptions.Value.Port, SecureSocketOptions.Auto);
        await smtp.SendAsync(message);
        await smtp.DisconnectAsync(true);
    }
}
