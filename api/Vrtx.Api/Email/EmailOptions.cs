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

// Only read when SMTP is the chosen delivery, which Program.cs decides from Smtp:Host.
public class SmtpOptions
{
    public string Host { get; set; } = "";
    public int Port { get; set; } = 25;
}
