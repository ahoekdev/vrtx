# 15. End-to-end tests with Playwright against the real stack

## Status
Accepted

## Context
The API tests (xUnit on a Postgres Testcontainer) and the web typecheck each see one side. Nothing ran the web app against the API in a browser, so a break between them (a rewrite, a server-side fetch, the confirmation email's link) showed up only after deploy (#71). Mocking the API in the browser would miss most of it: the confirm page and the home page fetch on the server, which Playwright cannot intercept.

## Decision
- **Playwright** (`@playwright/test`) in `web/`, tests in `web/e2e/`, so they share the web app's lint, Prettier, typecheck and Dependabot. Chromium only.
- **The real stack.** `just e2e` starts Postgres and Mailpit with compose; Playwright's `webServer` (`web/playwright.config.ts`) starts the API in Development (SMTP to Mailpit, ADR 12) and a production web build (`next build && next start`, as on Railway, so the build-time `/api` rewrite is covered).
- **Own ports and database:** API on 5081, web on 3001, database `vrtx_e2e` in the compose Postgres (the API's migrations create it). Dev servers on 5080 and 3000 and the dev database are untouched. Locally an e2e server already running on those ports is reused; in CI never.
- **No reset between tests.** Each test signs up with a unique address and finds its mail through Mailpit's search API by recipient.
- **No retries.** A flaky test fails and gets fixed. Traces are kept for failed tests; CI uploads the HTML report as an artifact on failure.
- **In the required `ci` job** (ADR 8), as its last steps, so a failing test blocks the merge. Not in the pre-commit hook: too slow.
- First tests: signup and confirm through the emailed link, signup with a registered email (the error on the field), and a confirm link with a bad code.

## Consequences
- `ci` takes a few minutes longer: the Chromium download, the web build and the API start.
- `npx playwright test` builds into `web/.next`, replacing a production build made with another `API_URL`. `next dev` builds elsewhere and is unaffected.
- Data the web app cannot create (lodges) has no e2e test until there is an endpoint for it; tests do not write to the database directly.
