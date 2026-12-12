using MimeKit;

namespace Vrtx.Api.Email;

public interface IEmailSender
{
    // The sender sets From; callers set To, Subject and Body.
    Task SendAsync(MimeMessage message, CancellationToken ct);
}
