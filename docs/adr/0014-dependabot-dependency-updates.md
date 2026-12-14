# 14. Dependency updates with Dependabot

## Status
Accepted

## Context
Dependencies were updated only when someone remembered to: npm in `/` (Lefthook) and `web/`, NuGet packages and the `dotnet-ef` tool in `api/`, and the GitHub Actions in CI. Security fixes and framework patches could sit unnoticed.

## Decision
- Dependabot, configured in `.github/dependabot.yml`, rather than Renovate: it is built into GitHub, needs no app or hosting, and covers every ecosystem here.
- npm and NuGet update weekly, GitHub Actions monthly. A 7-day cooldown skips releases younger than a week, so a broken or malicious release has time to be pulled.
- Minor and patch updates are grouped per ecosystem into one pull request. Packages that must move together are grouped by name: `next` with `eslint-config-next`, `react` with `react-dom` and their types, and the ASP.NET Core, EF Core and `Microsoft.Extensions` 10.0.x packages with `dotnet-ef` (`rollForward: false`, so it must match EF Core). Majors come as their own pull requests.
- `@types/node` majors are ignored: it follows the Node version in `web/.nvmrc`, which is bumped by hand.
- No Docker updates. The .NET images use floating `10.0` tags, which pick up patches on every build, and a Postgres major (`postgres:18` in `docker-compose.yml`, the tests and Railway) needs a data migration, not a tag bump.
- No auto-merge. Pull requests target `develop`, the default branch, where CI (ADR 8) checks them; a person merges.
- Dependabot alerts and security updates are enabled in the repository settings.

## Consequences
- Dependabot pull requests are the exception to "work comes from an issue": they have no issue, their branches are `dependabot/...` and their commits are `chore(deps): ...` without an issue number.
- An update that changes the OpenAPI spec (for example `Microsoft.AspNetCore.OpenApi`) fails `api-spec-check`; build the API on the Dependabot branch, commit `web/openapi.json` and push.
- `api/dotnet-tools.json` is outside the usual `.config/` folder; check the first NuGet run to confirm Dependabot updates `dotnet-ef` with the group.
