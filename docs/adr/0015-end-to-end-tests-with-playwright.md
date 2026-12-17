# 15. End-to-end tests with Playwright against the real stack

## Status
Accepted

## Context
The API tests (xUnit on a Postgres Testcontainer) and the web typecheck each see one side. Nothing ran the web app against the API in a browser, so a break between them (a rewrite, a server-side fetch, the confirmation email's link) showed up only after deploy (#71). Mocking the API in the browser would miss most of it: the confirm page and the home page fetch on the server, which Playwright cannot intercept.

## Decision
- **Playwright** (`@playwright/test`) in `web/`, tests in `web/e2e/`, so they share the web app's lint, Prettier, typecheck and Dependabot. Chromium only.
- **The real stack.** `just e2e` starts Postgres and Mailpit with compose; Playwright's `webServer` (`web/playwright.config.ts`) starts the API in Development (SMTP to Mailpit, ADR 12) and a production web build (`next build && next start`, as on Railway, so the build-time `/api` rewrite is covered).
- **Own ports and database:** API on 5081, web on 3001, database `vrtx_e2e` in the compose Postgres (the API's migrations create it). Dev servers on 5080 and 3000 and the dev database are untouched. Locally an e2e server already running on those ports is reused; in CI never.
- **No reset between tests.** Every account has a unique address, and its mail is found through Mailpit's search API by recipient.
- **Fixtures, the way the Playwright docs build them.** `web/e2e/fixtures/` holds one class per file, and `index.ts` extends Playwright's `test` with them; specs import `test` and `expect` from there and ask for fixtures by name, never building one themselves.
  - **Page objects:** `signupPage` and `loginPage` hold a page's locators and steps. A page a test fills in gets one; a page it only opens and reads (confirm, home) uses `page` directly.
  - **Logged in by default, one account per parallel worker** (the docs' pattern for tests that change server-side state). The worker-scoped `account` registers, confirms and logs in straight against the API, with the URL builders and request types Orval generates (ADR 7; `playwright.config.ts` sets `API_URL` for them), and saves the browser state under the test output folder; `storageState` loads it into every test. A logged-out spec resets it with `test.use({ storageState: { cookies: [], origins: [] } })`.
  - **Setup through the API, forms only in their own spec.** Whatever a test needs before its browser part begins (an account now, anything a later test needs first) is prepared through the API by a fixture; the browser is only for the part under test. Only `signup.spec.ts` and `login.spec.ts` drive those forms, and through them the web's `/api` rewrite, so setup is fast, never fails on a form change their specs already report, and a renamed endpoint fails the type-check. No test-only endpoints in the API, no writes to the database.
  - **Mailpit through its API only.** One worker-scoped `inbox` fixture reads it, for the account setup and the tests alike. `inbox.open(page, email)` renders the mail's HTML in the page (`setContent`) so a test clicks its link: the mail and its link are ours to test, Mailpit's viewer around them is not. Setup that only needs a link's parameters (the `account` fixture's confirmation) parses the HTML in Node with `node-html-parser` instead: no page, and the href decoded as a browser would. `newCredentials` gives a signup test an address nobody has used.
- **No retries.** A flaky test fails and gets fixed. Traces are kept for failed tests; CI uploads the HTML report as an artifact on failure.
- **In the required `ci` job** (ADR 8), as its last steps, so a failing test blocks the merge. Not in the pre-commit hook: too slow.
- First tests: signup and confirm through the emailed link, signup with a registered email (the error on the field), and a confirm link with a bad code. Then login through the form, and the redirect of logged-in users away from login and signup (ADR 20).

## Consequences
- `ci` takes a few minutes longer: the Chromium download, the web build and the API start.
- `npx playwright test` builds into `web/.next`, replacing a production build made with another `API_URL`. `next dev` builds elsewhere and is unaffected.
- Data the web app cannot create (lodges) has no e2e test until there is an endpoint for it; tests do not write to the database directly.
