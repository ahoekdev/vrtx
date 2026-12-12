using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using MimeKit;
using Vrtx.Api.Email;

namespace Vrtx.Api.Tests;

public class EmailConfirmationTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private class FakeEmailSender : IEmailSender
    {
        public List<MimeMessage> Sent { get; } = [];
        public Task SendAsync(MimeMessage message, CancellationToken ct)
        {
            Sent.Add(message);
            return Task.CompletedTask;
        }
    }

    private (HttpClient, FakeEmailSender) Client(string? smtpHost = "localhost")
    {
        var fake = new FakeEmailSender();
        var client = factory.WithWebHostBuilder(b =>
        {
            b.UseSetting("Smtp:Host", smtpHost);
            b.UseSetting("Web:BaseUrl", "http://web.test");
            b.ConfigureTestServices(s => s.AddSingleton<IEmailSender>(fake));
        }).CreateClient();
        return (client, fake);
    }

    [Fact]
    public async Task ValidEmail_SendsLinkToHomepage()
    {
        var (client, fake) = Client();
        var res = await client.PostAsJsonAsync("/auth/email-confirmations", new { email = "ann@example.com" });

        Assert.Equal(HttpStatusCode.Accepted, res.StatusCode);
        var message = Assert.Single(fake.Sent);
        Assert.Equal("ann@example.com", Assert.Single(message.To.Mailboxes).Address);
        Assert.Contains("http://web.test/", message.TextBody);
    }

    [Theory]
    [InlineData("")]
    [InlineData("not-an-email")]
    [InlineData("a@b.com, c@d.com")]
    [InlineData(null)]
    public async Task InvalidEmail_Returns400AndSendsNothing(string? email)
    {
        var (client, fake) = Client();
        var res = await client.PostAsJsonAsync("/auth/email-confirmations", new { email });

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Empty(fake.Sent);
    }

    [Fact]
    public async Task SmtpNotConfigured_Returns503AndSendsNothing()
    {
        var (client, fake) = Client(smtpHost: "");
        var res = await client.PostAsJsonAsync("/auth/email-confirmations", new { email = "ann@example.com" });

        Assert.Equal(HttpStatusCode.ServiceUnavailable, res.StatusCode);
        Assert.Empty(fake.Sent);
    }
}
