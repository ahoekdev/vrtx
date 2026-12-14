# vrtx

## Run locally

Prerequisites: Docker, the .NET 10 SDK, Node, and [`just`](https://github.com/casey/just).

Once, after cloning:

```bash
just setup
```

Then, each in its own terminal:

```bash
just services
```

```bash
just api
```

```bash
just web
```

Open http://localhost:3000. Email the app sends lands in Mailpit at http://localhost:8025.

| Recipe | Does |
|---|---|
| `just` | Lists the recipes |
| `just setup` | Installs the Git hooks (Lefthook) and web dependencies, creates `web/.env.local` if it's missing, restores the API |
| `just services` | Starts everything in `docker-compose.yml` (Postgres, Mailpit) |
| `just services-down` | Stops it |
| `just api` | Runs the API on http://localhost:5080; it applies migrations on startup |
| `just api-test` | Runs the API tests (needs Docker) |
| `just web` | Runs the web app on http://localhost:3000 |
| `just web-lint` | Lints the web app |
| `just web-stylelint` | Lints the web app's CSS with stylelint |
| `just web-format-check` | Fails if a web file is not formatted with Prettier (a pre-commit hook formats staged files) |
| `just web-typecheck` | Type-checks the web app against the generated API client |
| `just web-generate` | Regenerates the web API client from `web/openapi.json` |
| `just api-format-check` | Fails if a C# file is not formatted (`dotnet format`) |
| `just api-migrations-check` | Fails if a model change has no migration |
| `just api-spec-check` | Fails if `web/openapi.json` is out of date with the API |
