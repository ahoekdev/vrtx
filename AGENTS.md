# AGENTS.md

Lodge-listing app: an ASP.NET Core API (`api/`) on Postgres, deployed to Railway. Design decisions live in `docs/adr/`; read them before changing architecture, and add an ADR for a new decision.

## Commands
Run from the repo root; `just` lists every recipe.
- First time: `just setup`
- Local services (Postgres, Mailpit): `just services`; stop with `just services-down`. Mail the API sends lands in Mailpit at http://localhost:8025 (ADR 0012)
- Test: `just api-test` (needs Docker: tests start a `postgres:18` Testcontainer); `just web-test` for the web unit tests (Vitest, `*.test.ts` next to the code, ADR 0018)
- End-to-end: `just e2e` (needs Docker; starts Postgres and Mailpit, then its own API on :5081 and production web build on :3001 against the `vrtx_e2e` database; `just e2e --ui` to iterate). Tests live in `web/e2e/` (ADR 0015)
- Run: `just api`, then `curl localhost:5080/health`; `just web` for the frontend on :3000
- Lint web: `just web-lint`; CSS: `just web-stylelint`; type-check: `just web-typecheck`; format: `just web-format`. A pre-commit hook formats and lints staged web files (ESLint, stylelint) and formats staged C# files (Lefthook, installed by `npm install` at the root); CI runs `just web-stylelint`, `just web-format-check` and `just api-format-check` (ADR 0011)
- After any API endpoint or DTO change: build the API (rewrites `web/openapi.json`), commit the spec, then `just web-generate` (ADR 0007)
- After any model change: `just api-migrations-check` (`dotnet-ef` is a local tool in `api/dotnet-tools.json`; run `dotnet ef` from `api/`)

## Code layout
- One folder per feature (`api/Vrtx.Api/Lodges/`): the entity, its `IEntityTypeConfiguration<T>`, and its endpoints.
- A feature registers its services in an `Add<Feature>()` extension in its folder (`builder.Services.AddAuth()`), so `Program.cs` stays a list.
- Map a feature's endpoints in a group tagged with the feature name (`MapGroup("/lodges").WithTags("Lodges")`); the web client gets one file per tag (ADR 0007).
- The namespace follows the folder (`Vrtx.Api.Lodges`).
- `AppDb` applies all configurations with `ApplyConfigurationsFromAssembly`; do not map entities in `OnModelCreating`.
- Web: `web/components/ui/` holds one file per Base UI part (`@base-ui/react`), re-exported until it is styled; import Base UI only from there. `web/components/` holds the app's own shared components. Forms use `useAppForm` (`web/lib/form/form.ts`) with the field and form parts in `web/components/form/`, validated with the Orval-generated Zod schema (ADR 0014).
- Web: describe props and parameters in an `interface` above the function, not inline; use `type` only where an interface can't (unions, mapped types, aliases). ESLint enforces both.
- Web: don't destructure a hook's result. Name it after the hook without `use` and use dot notation (`const postAuthRegister = usePostAuthRegister(); postAuthRegister.mutate(…)`). ESLint enforces the no-destructuring part.

## Migrations
- Applied on API startup (ADR 0005). Never edit a migration that has been pushed; add a new one.
- Keep schema changes backward compatible: old code runs on the new schema during a deploy. Add first, remove in a later release.
- No demo data in migrations (see #13).
- Connection string is `ConnectionStrings:Default` in Npgsql key-value format (`Host=...;Username=...`), not a `postgresql://` URI.

## Workflow
- Work comes from GitHub issues. Branch `<issue>-<slug>` off `develop` (the default branch), and open the PR against `develop`. Commit `type(scope): summary (#issue)`.
- `main` and `develop` change only through PRs with a passing `ci` check; `develop` → `main` uses a merge commit, not squash (ADR 0014).
- PR review: answer each question in its own thread. Change code only when the reviewer asks for it ("do it"); otherwise explain and offer.
