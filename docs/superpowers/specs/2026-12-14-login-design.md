# Login and logout — design

## Intent
Registration and email confirmation work end to end; people can't log in from the site yet. A logged-in visitor
should see **Log out** in the header instead of **Log in**. Nothing on the API is restricted yet.

## Goals
- A `/login` page: email and password, then back to the homepage, logged in.
- The header shows Log in + Sign up to visitors and Log out to logged-in users, correct on first render.
- Log out ends the session.
- Sessions and confirmation links survive a deploy.

## Non-goals
- Restricting any endpoint or page, roles.
- Resending the confirmation link (#38), forgot/reset password pages, "remember me".
- Rate limiting (#29; Identity's lockout already applies to login).

## Approaches
Login sets Identity's cookie (`POST /auth/login?useCookies=true`) through the web's `/api` rewrite, so the cookie
is first-party and HttpOnly. The approaches differ in how the header learns the login state:
- **A. Server asks the API (picked).** The header, server-rendered, forwards the request's cookie to
  `GET /auth/manage/info`: 200 → Log out, otherwise Log in. Right on first render and always true; one API call
  per page view, and the header is dynamic (behind Suspense, ADR 0010).
- B. Browser asks after load (TanStack Query). Pages stay static, but the button flickers on every load.
- C. Server checks only that the cookie exists. Free, but shows Log out for a cookie the API no longer accepts.

## Design
**API**
- `POST /auth/logout` in the `Auth` group: `SignInManager.SignOutAsync()`, 204. Identity's endpoints have none
  (Microsoft's docs add the same one). Idempotent, so no authorization required. *(my call)*
- Data Protection keys persisted to Postgres: `AddDataProtection().PersistKeysToDbContext<AppDb>()`, `AppDb`
  implements `IDataProtectionKeyContext`, new package `Microsoft.AspNetCore.DataProtection.EntityFrameworkCore`,
  one migration adding `data_protection_keys`. Fixes logout-on-deploy and confirmation links breaking on deploy.
- New ADR: cookie login through the rewrite, and keys in Postgres.

**Web**
- `/login` page with a `useAppForm` form validated by the generated `PostAuthLoginBody` schema, like the signup
  form. On success: navigate to `/` and refresh, so the header re-renders.
- Identity answers a failed login with 401 and a detail code; the form maps it to a form-level message
  *(wording is my call)*:
  - `Failed` → "Email or password is incorrect."
  - `NotAllowed` → "Confirm your email address first. Check your inbox."
  - `LockedOut` → "Too many attempts. Try again in a few minutes."
  - anything else → "Something went wrong."
- Header: an async server component reads the request cookies, calls `manage/info` with them, and renders
  either Log in + Sign up links or a Log out button, inside Suspense.
- Log out button (client): calls the logout mutation through `/api`, then refreshes the router.

## Tests
- API: login with `useCookies=true` sets a cookie that `manage/info` accepts; logout clears it; a key is
  stored in `data_protection_keys`.
- Web: run by hand with Playwright against `just services`, `just api`, `just web` (e2e tests are #71).

## Left to the builder
Exact markup and styling of the login page and header; the issue number for commits.
