# 18. Vitest for web unit tests

## Status
Accepted

## Context
The web app had no tests. Some of its code relies on behaviour that type-checking and linting can't see. `isLoggedIn()` treats any thrown error as logged out, so it is only correct because the generated client throws on every non-2xx response (`forceSuccessResponse` in `web/orval.overrides.ts`). Without that setting, a 401 would count as logged in (review of #84).

## Decision
- [Vitest](https://vitest.dev) runs unit tests for the web app: `just web-test` (`npm test`, `vitest run`). CI runs it after the type-check.
- Tests sit next to the code as `*.test.ts`.
- Tests run in Node, Vitest's default environment, with no DOM. `vitest.config.mts` sets Vite's `resolve.tsconfigPaths`, so `@/` imports work as they do in the app.
- Tests call the generated client with `fetch` stubbed (`vi.stubGlobal`), so they exercise the client as Orval generated it.

Alternatives:
- Jest: needs its own TypeScript and ESM transform setup; Vitest uses the same resolution as Vite with no extra config.
- Only a code comment for assumptions like the one above: nothing fails when the assumption breaks.

## Consequences
- `@types/node` follows the Node version in `web/.nvmrc` (26), which Vitest needs (at least 22).
- Component tests would need a DOM environment (jsdom or happy-dom) and Testing Library; add those with the first component test.
- Server-only Next.js modules such as `next/headers` are mocked with `vi.mock`, since a test has no request.
