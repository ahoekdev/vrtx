using System.Net;
using System.Net.Http.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Vrtx.Api.Email;

namespace Vrtx.Api.Tests;

public class AuthTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private const string Password = "correct horse battery";

    // Our real email texts, captured instead of delivered.
    private class CapturingEmailSender(IOptions<EmailOptions> email, IOptions<WebOptions> web) : EmailSender(email, web)
    {
        public List<(string To, string Subject, string Text)> Sent { get; } = [];

        protected override Task SendAsync(string to, string subject, string text)
        {
            Sent.Add((to, subject, text));
            return Task.CompletedTask;
        }
    }

    private async Task<(HttpClient, CapturingEmailSender)> ClientAsync(string environment = "Development")
    {
        await factory.ResetDatabaseAsync();
        CapturingEmailSender? sender = null;
        var app = factory.WithWebHostBuilder(b =>
        {
            b.UseEnvironment(environment);
            b.UseSetting("Web:BaseUrl", "http://web.test");
            // Outside Development, email goes through Resend; the capturing sender below replaces it.
            b.UseSetting("Resend:ApiKey", "test");
            b.UseSetting("Email:From", "Vrtx <no-reply@vrtx.test>");
            b.ConfigureTestServices(s => s.AddSingleton<IEmailSender<IdentityUser<Guid>>>(sp =>
                sender = ActivatorUtilities.CreateInstance<CapturingEmailSender>(sp)));
        });
        var client = app.CreateClient();
        _ = app.Services.GetRequiredService<IEmailSender<IdentityUser<Guid>>>();
        return (client, sender!);
    }

    private static Task<HttpResponseMessage> Register(HttpClient client, string password = Password) =>
        client.PostAsJsonAsync("/auth/register", new { email = "ann@example.com", password });

    private static Task<HttpResponseMessage> Login(HttpClient client, bool useCookies = false) =>
        client.PostAsJsonAsync($"/auth/login?useCookies={useCookies}", new { email = "ann@example.com", password = Password });

    // A client whose user has registered and confirmed their email.
    private async Task<HttpClient> ConfirmedClientAsync(string environment = "Development")
    {
        var (client, sender) = await ClientAsync(environment);
        await Register(client);
        var query = Regex.Match(Assert.Single(sender.Sent).Text, @"/confirm(\?\S+)").Groups[1].Value;
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync($"/auth/confirmEmail{query}")).StatusCode);
        return client;
    }

    [Fact]
    public async Task Register_SendsLinkToConfirmPage()
    {
        var (client, sender) = await ClientAsync();

        Assert.Equal(HttpStatusCode.OK, (await Register(client)).StatusCode);
        var mail = Assert.Single(sender.Sent);
        Assert.Equal("ann@example.com", mail.To);
        Assert.Matches(@"http://web\.test/confirm\?userId=[0-9a-f-]{36}&code=\S+", mail.Text);
    }

    [Fact]
    public async Task ConfirmedUser_CanLogIn()
    {
        var client = await ConfirmedClientAsync();

        Assert.Equal(HttpStatusCode.OK, (await Login(client)).StatusCode);
    }

    [Fact]
    public async Task LoginWithCookies_LetsManageInfoSeeTheUser()
    {
        var client = await ConfirmedClientAsync();

        Assert.Equal(HttpStatusCode.OK, (await Login(client, useCookies: true)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/auth/manage/info")).StatusCode);
    }

    [Fact]
    public async Task Logout_EndsTheSession()
    {
        var client = await ConfirmedClientAsync();
        await Login(client, useCookies: true);

        Assert.Equal(HttpStatusCode.NoContent, (await client.PostAsync("/auth/logout", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/auth/manage/info")).StatusCode);
    }

    [Fact]
    public async Task Logout_WithoutSession_Returns204()
    {
        var (client, _) = await ClientAsync();

        Assert.Equal(HttpStatusCode.NoContent, (await client.PostAsync("/auth/logout", null)).StatusCode);
    }

    // The API is reached over plain HTTP on Railway's private network, so the default policy would drop Secure.
    [Theory]
    [InlineData("Development", false)]
    [InlineData("Production", true)]
    public async Task LoginCookie_IsSecureOutsideDevelopment(string environment, bool secure)
    {
        var client = await ConfirmedClientAsync(environment);

        var res = await Login(client, useCookies: true);
        var cookie = Assert.Single(res.Headers.GetValues("Set-Cookie"), c => c.StartsWith(".AspNetCore.Identity.Application="));
        Assert.Equal(secure, cookie.Contains("; secure", StringComparison.OrdinalIgnoreCase));
    }

    [Fact]
    public async Task UnconfirmedUser_CannotLogIn()
    {
        var (client, _) = await ClientAsync();
        await Register(client);

        Assert.Equal(HttpStatusCode.Unauthorized, (await Login(client)).StatusCode);
    }

    [Fact]
    public async Task ShortPassword_Returns400AndSendsNothing()
    {
        var (client, sender) = await ClientAsync();
        var res = await Register(client, password: "eleven char");

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Contains("password", (await res.Content.ReadFromJsonAsync<HttpValidationProblemDetails>())!.Errors.Keys);
        Assert.Empty(sender.Sent);
    }

    [Fact]
    public async Task TakenEmail_IsReportedOnEmail()
    {
        var (client, _) = await ClientAsync();
        await Register(client);
        var res = await Register(client);

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        var errors = (await res.Content.ReadFromJsonAsync<HttpValidationProblemDetails>())!.Errors;
        Assert.Equal(["email"], errors.Keys);
        Assert.Contains("already taken", Assert.Single(errors["email"]));
    }

    [Fact]
    public async Task BadConfirmationCode_Returns401()
    {
        var (client, _) = await ClientAsync();
        await Register(client);

        var res = await client.GetAsync($"/auth/confirmEmail?userId={Guid.NewGuid()}&code=bad");
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public void MissingEmailFrom_StopsStartup()
    {
        var app = factory.WithWebHostBuilder(b => b.UseSetting("Email:From", ""));

        var error = Assert.Throws<OptionsValidationException>(() => app.Services);
        Assert.Contains("From", error.Message);
    }

    [Fact]
    public void SmtpWithoutPort_StopsStartup() // a missing Smtp:Port binds to 0
    {
        var app = factory.WithWebHostBuilder(b => b.UseSetting("Smtp:Port", "0"));

        var error = Assert.Throws<OptionsValidationException>(() => app.Services);
        Assert.Contains("Port", error.Message);
    }

    [Fact]
    public void ProductionWithoutResendKey_StopsStartup()
    {
        var app = factory.WithWebHostBuilder(b => b.UseEnvironment("Production"));

        var error = Assert.Throws<OptionsValidationException>(() => app.Services);
        Assert.Contains("Resend:ApiKey is required.", error.Message);
    }
}
