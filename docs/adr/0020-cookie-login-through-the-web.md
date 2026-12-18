# 20. Login with Identity's cookie, through the web

## Status
Accepted

## Context
People log in on the web (#75). Identity's `/auth/login` either returns bearer tokens or sets a cookie (`?useCookies=true`). The browser reaches the API only through the web's `/api` rewrite (ADR 4), and server-rendered pages need to know whether the visitor is logged in, to show Log in or Log out on first render.

## Decision
- **The cookie, not tokens.** The browser logs in through `/api/auth/login?useCookies=true`, so the cookie is first-party to the web's domain and HttpOnly; no token is ever in JavaScript. Persistent, 14 days sliding: Identity's default.
- **Server-rendered pages ask the API.** They forward the visitor's cookie to `GET /auth/manage/info`: 200 means logged in, anything else (including an error or a timeout) means logged out, so an API outage never breaks a page.
- **No cookie, no call.** A request without the session cookie is logged out without asking the API, so visitors never wait on it. The cookie is named `.AspNetCore.Identity.Application`: Identity's default, set explicitly in `AuthServices` because the web depends on it. Renaming it means changing `web/lib/api/session-cookie.ts` in the same release, and logs everyone out.
- **Always `Secure`.** The flag tells the browser to send the cookie back only over HTTPS. The API sets it, but is reached over plain HTTP on Railway's private network, so Identity's default policy (`SameAsRequest`) would leave it off. Locally the site runs on `http://localhost`, which Chrome and Firefox treat as secure; Safari does not, so local login needs another browser.
- **Our own `POST /auth/logout`** (`SignInManager.SignOutAsync`, 204): Identity's endpoints have none. Ending no session is harmless, so it needs no authorization.

Alternatives:
- **Bearer tokens** (Identity's opaque ones from `/auth/login`, or a JWT setup on top). They work for any client and on any domain, and nothing is sent automatically, so there's no CSRF; a JWT can also be checked by other services without asking this API. But JavaScript has to hold them, so XSS can steal one and use it anywhere until it expires; page loads don't send them, so server-rendered pages never know who's logged in; the client needs refresh logic; and logout can't revoke them. The cookie's own risks are small here: CSRF is blocked by `SameSite=Lax` and a JSON-only API without CORS, and being tied to the site's domain doesn't matter while the web is the only client.
- The browser checking the login after the page loads: the header flickers on every load.
- Checking only that the cookie exists: shows Log out for a cookie the API no longer accepts. Its absence is still a reliable no, which is all the web uses it for.
- Redirecting logged-in users away from login and signup in Next's `proxy.ts`, for a real 307 before rendering: the proxy also runs on every prefetch of those links, and with this opaque cookie it could only check that the cookie exists. A cookie the API no longer accepts would then bounce its owner from the login page they need. The pages check during render instead, so the redirect arrives inside the streamed response.

## Consequences
- Every page view with the session cookie makes one extra call to the API, and the header is rendered dynamically.
- The cookie is signed with the Data Protection keys in Postgres (ADR 19), encrypted with a certificate (ADR 23), so the database alone is not enough to forge one.
- A mobile app would use bearer tokens from the same endpoint.
