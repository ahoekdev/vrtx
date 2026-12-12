using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace Vrtx.Api.Email;

// Sends over SMTP with MailKit (ADR 0011). Locally that is Mailpit; no credentials or TLS until a real provider needs them.
public class SmtpEmailSender(IConfiguration config) : IEmailSender
{
    public async Task SendAsync(MimeMessage message, CancellationToken ct)
    {
        message.From.Add(MailboxAddress.Parse(config["Smtp:From"]!));
        using var smtp = new SmtpClient();
        await smtp.ConnectAsync(config["Smtp:Host"]!, config.GetValue("Smtp:Port", 25), SecureSocketOptions.Auto, ct);
        await smtp.SendAsync(message, ct);
        await smtp.DisconnectAsync(true, ct);
    }
}
