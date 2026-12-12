# 11. Email over SMTP from the API

## Status
Accepted

## Context
Authentication is coming and needs email (confirmation, later password reset). The first step is a homepage registration form that sends a confirmation email, working locally only. No production email provider has been chosen.

## Decision
- **The API sends email**, not the web app: authentication will live in the API.
- **SMTP with MailKit**, behind `IEmailSender` (`Email/`). One sending path from local to production; a real provider's SMTP drops in later. `System.Net.Mail.SmtpClient` is not used: Microsoft marks it not recommended for new code.
- **Mailpit locally**, in `docker-compose.yml` (SMTP on 1025, inbox at http://localhost:8025).
- **`Smtp` and `Web:BaseUrl` are set only in `appsettings.Development.json`.** Where `Smtp:Host` is missing, endpoints that send email return 503; startup does not require SMTP, so deploys are unaffected.
- Flows that send email are features of their own (`Auth/` for registration, login and password reset) and share the sender.

## Consequences
- Nothing sends email outside Development until a provider is configured.
- Connecting a real provider needs credentials/TLS settings, and rate limiting first (#29): a public endpoint that mails any address can be abused.
- Tests replace `IEmailSender` with a fake; the MailKit wiring is checked by hand in Mailpit.
