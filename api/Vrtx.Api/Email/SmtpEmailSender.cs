using Microsoft.AspNetCore.Components.Web;
using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;

namespace Vrtx.Api.Email;

// SMTP with MailKit, used locally with Mailpit (ADR 0012). No credentials or TLS settings: Railway's Hobby plan blocks SMTP, so production uses Resend.
public class SmtpEmailSender(
    HtmlRenderer renderer, IOptions<SmtpOptions> smtpOptions, IOptions<EmailOptions> email, IOptions<WebOptions> web)
    : EmailSender(renderer, email, web)
{
    protected override async Task SendAsync(string to, string subject, string html)
    {
        // HTML only: unlike Resend, MailKit adds no plain-text version, so locally Mailpit shows the HTML alone.
        var message = new MimeMessage { Subject = subject, Body = new TextPart("html") { Text = html } };
        message.From.Add(MailboxAddress.Parse(From));
        message.To.Add(MailboxAddress.Parse(to));

        using var smtp = new SmtpClient();
        await smtp.ConnectAsync(smtpOptions.Value.Host, smtpOptions.Value.Port, SecureSocketOptions.Auto);
        await smtp.SendAsync(message);
        await smtp.DisconnectAsync(true);
    }
}
