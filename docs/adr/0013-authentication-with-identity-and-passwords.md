# 13. Authentication with ASP.NET Core Identity and passwords

## Status
Accepted

## Context
Users need accounts. We compared logging in with a password against a magic link. Magic links mean no password storage, but every login then depends on email delivery. With passwords, Identity provides the whole flow.

## Decision
- **Passwords**, with **ASP.NET Core Identity's ready-made endpoints**: `app.MapGroup("/auth").WithTags("Auth").MapIdentityApi<IdentityUser<Guid>>()`. That maps all ten endpoints (register, login, refresh, confirmEmail, resendConfirmationEmail, forgotPassword, resetPassword, manage/info, manage/2fa). They cannot be switched off one by one.
- **Identity's own user type and table names** (`asp_net_users`, …), with one exception: the key is a `Guid` that Postgres generates, with `uuidv4()` (ADR 17), configured in `Auth/IdentityConfigurations.cs`. Changing a key type later would mean a data migration across every reference, which is why this is the one deviation.
- **`AppDb` inherits `IdentityDbContext<IdentityUser<Guid>, IdentityRole<Guid>, Guid>`** and calls `base.OnModelCreating` before applying our configurations.
- **Passwords need at least 15 characters, with no composition rules** (NIST SP 800-63B: 15 for a password used as the only factor, 8 only with MFA; MFA is optional here, so 15 applies). The rule is checked when a password is set, so existing 12–14 character passwords keep working until changed.
- **`RequireConfirmedEmail = true`:** login refuses accounts that have not confirmed their email. The email links to the web's `/confirm` page (ADR 12).

## Consequences
- Registration reveals whether an address already has an account ("Username … is already taken"). Hiding that would mean writing our own register endpoint, so it is accepted.
- `/auth/login`, `/auth/forgotPassword` and the rest are live from the start, before the web has pages for them.
- Identity's `confirmEmail` answers 200 with plain text, which the generated client cannot parse as JSON. The `/confirm` page takes only the URL from the generated client and checks the status itself.
- Adding fields to users later means a subclass of `IdentityUser<Guid>` and renaming the type wherever it is used.
