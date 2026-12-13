using System.ComponentModel.DataAnnotations;

namespace Vrtx.Api.Email;

// Checked when the API starts (ValidateOnStart in Program.cs, ADR 0012): a missing setting stops startup instead of failing the first email.
public class EmailOptions
{
    [Required] public string From { get; set; } = "";
}

// The web app's public address, for links in emails (the API itself is private, ADR 0004).
public class WebOptions
{
    [Required, Url] public string BaseUrl { get; set; } = "";
}

// Checked on startup in Development, where SMTP delivers email (AddEmail). No default port: providers differ (587, 465, Mailpit's 1025).
public class SmtpOptions
{
    [Required] public string Host { get; set; } = "";
    [Range(1, 65535)] public int Port { get; set; }
}
