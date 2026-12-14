# 7. The API's OpenAPI document is the source of truth for web types

## Status
Accepted

## Context
The web app kept hand-written copies of the API's DTOs and built its own `fetch` calls. Every new endpoint added another copy to keep in sync by hand (ADR 1), and nothing caught a drift until runtime.

## Decision
- The API describes itself with ASP.NET Core's built-in OpenAPI support (`AddOpenApi`). Endpoints return `TypedResults` so their response types appear in the document.
- The document is generated at **build time** by `Microsoft.Extensions.ApiDescription.Server`: every Debug `dotnet build` writes `web/openapi.json`, which is committed. Release builds (the Docker image) skip it. No running API or database is needed; `Program.cs` skips migrations when the build tool runs it.
- The spec lives in `web/` because the Railway web service builds from `web/` only, and its watch patterns then pick up spec changes.
- Orval generates types and a `fetch` client from it into `web/lib/api/__generated__/`. That output is **gitignored** and generated in `postinstall`, so it can never go stale, adds no review noise or merge conflicts, and the web build needs no .NET. It uses `mode: "tags-split"`: one client file per OpenAPI tag (`lodges/lodges.ts`) and shared types in `api.schemas.ts`. Each feature's endpoints get their own tag (`MapGroup("/lodges").WithTags("Lodges")`). Hand-written API code can go next to it in `web/lib/api/`.
- Orval also generates **Zod schemas** for the same operations (`auth/auth.zod.ts`), which forms use to validate input, so validation rules live once, in the API. Where a request type can't carry validation attributes, such as Identity's `RegisterRequest`, a schema transformer in the feature's `Add<Feature>()` adds the rules to the spec.
- One base URL for both sides, via Orval's `baseUrl.runtime`: `API_URL` on the server, `/api` in the browser (the rewrite of ADR 4). Generated functions return the data and throw on non-2xx (`includeHttpResponseReturnType: false`, `forceSuccessResponse: true`).
- The spec is not served over HTTP (no `MapOpenApi`); the committed file is the only copy.
- CI (ADR 8) fails a pull request when `web/openapi.json` differs from a fresh build (`just api-spec-check`), and type-checks the web app against the generated client (`just web-typecheck`).

## Consequences
- No hand-written API types in the web app. An API change that breaks the web app fails the typecheck before merge.
- Every API change must commit the rebuilt `web/openapi.json`, or CI fails. Building the API locally is enough to update it.
- After pulling an API change, run `npm install` or `just web-generate` to refresh the client.
- The API build writes into `web/`, a deliberate coupling between the two folders.
