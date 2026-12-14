# Login and logout — design

Issue: #75

## Intent
Registration and email confirmation work end to end; people can't log in from the site yet. A logged-in visitor
should see **Log out** in the header instead of **Log in**. Nothing on the API is restricted yet.

## Goals
- A `/login` page: email and password, then to the homepage, logged in.
- The header shows Log in + Sign up to visitors and only Log out to logged-in users, correct on first render.
- Log out ends the session and goes to the homepage.
- Sessions and confirmation links survive a deploy.

## Non-goals
- Restricting any endpoint or page, roles.
- Resending the confirmation link (#38), forgot/reset password pages, "remember me".
- Showing the user's email in the header.
- Returning to the page the user came from after login.
- Rate limiting (#29; Identity's lockout already applies to login).
- Encrypting the Data Protection keys (#73, required before the first restricted endpoint).

## Anti-goals
- An API outage must not break pages: the login check never throws into a page.

## Approaches
Login sets Identity's cookie (`POST /auth/login?useCookies=true`) through the web's `/api` rewrite, so the cookie
is first-party and HttpOnly. The approaches differ in how the web learns the login state:
- **A. Server asks the API (picked).** Server-rendered code forwards the request's cookie to
  `GET /auth/manage/info`. Right on first render and always true; one API call per page view, and the header is
  dynamic (behind Suspense, ADR 0010).
- B. Browser asks after load (TanStack Query). Pages stay static, but the button flickers on every load.
- C. Server checks only that the cookie exists. Free, but shows Log out for a cookie the API no longer accepts.

## Design
**API**
- `POST /auth/logout` in the `Auth` group: `SignInManager.SignOutAsync()`, 204. Identity's endpoints have none
  (Microsoft's docs add the same one). Idempotent, so no authorization required.
- Login cookie: persistent, 14 days sliding (Identity's default for `useCookies=true`), HttpOnly, and
  `SecurePolicy = Always` outside Development. In production the API is reached over plain HTTP on Railway's
  private network, so the default (`SameAsRequest`) would drop the Secure flag. Development stays on
  `SameAsRequest`, because Safari drops Secure cookies on `http://localhost`.
- Data Protection keys persisted to Postgres, unencrypted: `AddDataProtection().PersistKeysToDbContext<AppDb>()`,
  `AppDb` implements `IDataProtectionKeyContext`, new package
  `Microsoft.AspNetCore.DataProtection.EntityFrameworkCore`, one migration adding `data_protection_keys`. Fixes
  logout-on-deploy and confirmation links breaking on deploy.
- New ADR: cookie login through the rewrite, Secure policy, keys in Postgres unencrypted and why (a forged
  cookie grants nothing while nothing is restricted; #73 encrypts them before that changes).

**Web**
- One shared server helper: forward the request's cookies to `GET /auth/manage/info`; logged in only on 200.
  Any other status, a network error or a timeout counts as logged out.
- `/login` page with a `useAppForm` form validated by the generated `PostAuthLoginBody` schema, like the signup
  form. On success: navigate to `/` and refresh, so the header re-renders.
- Identity answers a failed login with 401 and a detail code; the form maps it to a form-level message:
  - `Failed` → "Email or password is incorrect."
  - `NotAllowed` → "Confirm your email address first. Check your inbox." The line carries a `shortcut:` comment:
    an unconfirmed user can't get a new link from here; #38 adds a resend button.
  - `LockedOut` → "Too many attempts. Try again in a few minutes."
  - anything else → "Something went wrong."
- `/login` and `/signup` redirect a logged-in user to `/`, using the shared helper.
- Header: renders Log in + Sign up links or a Log out button from the shared helper, inside Suspense.
- Log out button (client): calls the logout mutation through `/api`, then navigates to `/` and refreshes.
- Links: "No account yet? Sign up" on `/login`; "Already have an account? Log in" on `/signup`; a successful
  `/confirm` links to "Log in" instead of "Back to the homepage" (a failed one keeps the homepage link).

## Tests
- API: login with `useCookies=true` sets a cookie that `manage/info` accepts; logout clears it; a key is
  stored in `data_protection_keys`; the cookie is Secure outside Development.
- Web: run by hand with Playwright against `just services`, `just api`, `just web` (e2e tests are #71).

## Left to the builder
Exact markup and styling of the login page and header.
