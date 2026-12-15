# 12. Email from the API: SMTP locally, Resend in production

## Status
Accepted

## Context
Registration (ADR 13) sends a confirmation email, and password resets will send codes. ASP.NET Core Identity writes these emails but never delivers them: it calls an `IEmailSender<TUser>` that the app provides. Railway's Hobby plan blocks outbound SMTP, so production cannot use SMTP at all.

## Decision
- **The API sends email**, through one `IEmailSender<IdentityUser<Guid>>` (`Email/`). A shared base class, `EmailSender`, writes each email inline twice: as plain text, and as HTML with its link as an anchor (#82). The subclasses only deliver both parts: SMTP as `multipart/alternative`, Resend as `TextBody` and `HtmlBody`, so a client that does not show HTML falls back to the text.
- **Locally: SMTP to Mailpit** with MailKit (`SmtpEmailSender`). Mailpit runs in `docker-compose.yml`, with the inbox at http://localhost:8025. `Smtp` is set only in `appsettings.Development.json`, with no credentials or TLS settings.
- **Production: Resend's HTTP API** with Resend's .NET SDK (`ResendEmailSender`), on the verified domain `vrtx-tours.com`. Railway variables on `api`: `Resend__ApiKey` (secret), `Email__From` and `Web__BaseUrl`.
- **Choosing the sender:** by environment. Development uses SMTP (Mailpit); every other environment uses Resend. Missing settings stop the API at startup (options with `ValidateOnStart`): `Email:From` and `Web:BaseUrl` always, `Smtp:Host` and `Smtp:Port` in Development, `Resend:ApiKey` elsewhere. Without that check, Identity would create users and silently send nothing, or the first email would fail. To try Resend locally, run with `ASPNETCORE_ENVIRONMENT=Production`.
- **Links point at the web app, not the API.** The API is private (ADR 4), so the sender rewrites Identity's confirmation link to `{Web:BaseUrl}/confirm?userId=…&code=…`. The web's `/confirm` page then calls the API.

## Consequences
- Local and production deliver through different code. The Resend sender has one unit test with a fake HTTP handler. Real delivery is only seen in production.
- Set the Railway variables before deploying code that needs them, or the API will not start.
- A public endpoint that sends email can be abused: rate limiting (#29) is needed before the address is shared.
- Tests replace the sender with a subclass of `EmailSender` that captures the texts and the HTML. The e2e test (ADR 15) opens the HTML in Mailpit and clicks the link.
- A change to an email's wording has to be made in both parts.
