# 10. Cache Components: dynamic by default, cache explicitly

## Status
Accepted. Amends ADR 9: the server prefetch streams in under `<Suspense>`.

## Context
The web app was set up without Cache Components (#5). Next then prerenders pages at build time, so `app/page.tsx` needed `export const dynamic = "force-dynamic"`: the API is on Railway's private network (ADR 4), which `next build` cannot reach. `create-next-app` 16.5 turns Cache Components on by default, and Next is making it, with Partial Prefetching, the only mode in its next major release.

## Decision
- `cacheComponents: true` and `partialPrefetching: true` in `web/next.config.ts`.
- Data is fetched at request time unless it is cached. Cache only with `use cache` (with `cacheLife`/`cacheTag`), where it is chosen on purpose. No route segment config (`dynamic`, `revalidate`, `fetchCache`).
- Uncached data renders inside `<Suspense>`. Next prerenders the rest of the page into a static shell at build time and streams the data in per request. On `/` the shell is the heading plus a "Loading lodges…" fallback.
- `typedRoutes: true`: Next generates a `Route` type from `app/`, so `next/link`'s `href` and `router.push`/`replace`/`prefetch` only accept routes that exist. A component that passes an `href` on types it as `Route`; a string built at runtime needs `as Route`.
- `app/error.tsx` handles a failed render with a message and a retry button, as the Next docs recommend for uncaught errors.

## Consequences
- A link to a route that doesn't exist fails `just web-typecheck` (and so CI), e.g. `Type '"/sigup"' is not assignable to type 'Route'. Did you mean '"/signup"'?`.
- `next build` needs no API: nothing uncached runs at build time. `API_URL` is still read at build time for the rewrite (`web/README.md`).
- The shell is sent before the data, so a streamed response is always `200`, also when the data fails. A failed prefetch shows `app/error.tsx` in a `200` response, no longer a `500`.
- Next validates during `next dev` and `next build` that uncached data sits inside `<Suspense>`; a page that awaits uncached data outside one fails the build.
- With Cache Components, Next keeps recently visited routes mounted but hidden (React `<Activity>`) on client navigation, so their state survives going back.
