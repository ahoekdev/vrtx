using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.Logging.Abstractions;
using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Resend;
using Vrtx.Api.Email;

namespace Vrtx.Api.Tests;

public class ResendEmailSenderTests
{
    private class FakeHandler(HttpStatusCode status) : HttpMessageHandler
    {
        public HttpRequestMessage? Request { get; private set; }
        public string? Body { get; private set; }

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            Request = request;
            Body = await request.Content!.ReadAsStringAsync(ct);
            return new HttpResponseMessage(status) { Content = new StringContent($$"""{"id":"{{Guid.NewGuid()}}"}""") };
        }
    }

    private static ResendEmailSender Sender(FakeHandler handler)
    {
        // Registered as in AddEmail (Email/EmailServices.cs), with the fake handler instead of the network.
        var services = new ServiceCollection();
        services.AddResend(o => o.ApiToken = "re_test").ConfigurePrimaryHttpMessageHandler(() => handler);
        var provider = services.BuildServiceProvider();
        var resend = provider.CreateScope().ServiceProvider.GetRequiredService<IResend>();
        return new ResendEmailSender(new HtmlRenderer(provider, NullLoggerFactory.Instance), resend,
            Options.Create(new EmailOptions { From = "Vrtx <no-reply@vrtx-tours.com>" }),
            Options.Create(new WebOptions { BaseUrl = "https://web.test" }));
    }

    [Fact]
    public async Task Sends_HtmlEmail_ToResend()
    {
        var handler = new FakeHandler(HttpStatusCode.OK);
        await Sender(handler).SendConfirmationLinkAsync(new IdentityUser<Guid>(), "ann@example.com",
            "http://api/auth/confirmEmail?userId=1&amp;code=abc");

        Assert.Equal(HttpMethod.Post, handler.Request!.Method);
        Assert.Equal("https://api.resend.com/emails", handler.Request.RequestUri!.ToString());
        Assert.Equal("Bearer re_test", handler.Request.Headers.Authorization!.ToString());
        var body = JsonDocument.Parse(handler.Body!).RootElement;
        Assert.Equal("Vrtx <no-reply@vrtx-tours.com>", body.GetProperty("from").GetString());
        Assert.Contains("ann@example.com", body.GetProperty("to").ToString());
        Assert.Equal("Confirm your email address", body.GetProperty("subject").GetString());
        // No text: Resend then generates the plain-text version from the HTML (an empty string would opt out).
        Assert.False(body.TryGetProperty("text", out var text) && text.ValueKind == JsonValueKind.String);
        Assert.Contains("<a href=\"https://web.test/confirm?userId=1&amp;code=abc\">", body.GetProperty("html").GetString());
    }

    [Fact]
    public async Task ErrorResponse_Throws()
    {
        var handler = new FakeHandler(HttpStatusCode.UnprocessableEntity);
        await Assert.ThrowsAnyAsync<Exception>(() =>
            Sender(handler).SendPasswordResetCodeAsync(new IdentityUser<Guid>(), "ann@example.com", "123"));
    }
}
