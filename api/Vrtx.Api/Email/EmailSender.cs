using System.Net;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace Vrtx.Api.Email;

// The emails Identity sends, rendered as HTML from the Razor components in this folder; subclasses only deliver them (ADR 0012, 0016).
public abstract class EmailSender(HtmlRenderer renderer, IOptions<EmailOptions> email, IOptions<WebOptions> web)
    : IEmailSender<IdentityUser<Guid>>
{
    protected string From => email.Value.From;

    protected abstract Task SendAsync(string to, string subject, string html);

    public async Task SendConfirmationLinkAsync(IdentityUser<Guid> user, string email, string confirmationLink)
    {
        // Identity's link points at its own endpoint on the private API: /auth/confirmEmail?userId=…&code=…, plus &changedEmail=…
        // after an address change. People can't reach the API, so the email links to the web's /confirm page with that same query,
        // and the page passes it on to the API. Identity HTML-encodes the link; decode it first.
        var query = new Uri(WebUtility.HtmlDecode(confirmationLink)).Query;
        var link = $"{web.Value.BaseUrl.TrimEnd('/')}/confirm{query}";
        await SendAsync(email, "Confirm your email address",
            await RenderAsync<ConfirmEmail>(new() { [nameof(ConfirmEmail.Link)] = link }));
    }

    public async Task SendPasswordResetCodeAsync(IdentityUser<Guid> user, string email, string resetCode) =>
        await SendAsync(email, "Reset your password",
            await RenderAsync<ResetCodeEmail>(new() { [nameof(ResetCodeEmail.Code)] = WebUtility.HtmlDecode(resetCode) }));

    // MapIdentityApi sends reset codes, not links; this is here because the interface requires it.
    public async Task SendPasswordResetLinkAsync(IdentityUser<Guid> user, string email, string resetLink) =>
        await SendAsync(email, "Reset your password",
            await RenderAsync<ResetLinkEmail>(new() { [nameof(ResetLinkEmail.Link)] = WebUtility.HtmlDecode(resetLink) }));

    // HtmlRenderer only renders on its dispatcher.
    private Task<string> RenderAsync<T>(Dictionary<string, object?> parameters) where T : IComponent =>
        renderer.Dispatcher.InvokeAsync(async () =>
            (await renderer.RenderComponentAsync<T>(ParameterView.FromDictionary(parameters))).ToHtmlString());
}
