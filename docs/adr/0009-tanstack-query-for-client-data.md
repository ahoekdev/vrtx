# 9. Server Components render first; TanStack Query owns client-side data

## Status
Accepted. Amends ADR 7: Orval now generates TanStack Query hooks next to the `fetch` functions.

## Context
`LodgeList` managed its own `useState` + `fetch` for loading, errors and the cursor. More client-side data work is coming (lists, mutations, cache invalidation), and hand-rolling that per component repeats the same state machine and has no shared cache.

## Decision
- **Server Components fetch the first render.** A page calls the generated `fetch` function (`getLodges()`) and passes the result to a client component, so the first page is in the HTML.
- **TanStack Query handles everything after that** in the browser: pagination, mutations, refetching. No component keeps fetch state in `useState`.
- The server result seeds the query through `initialData`. Hydrating a server-side `QueryClient` (`HydrationBoundary`) is not used until a page needs more than one query seeded.
- Orval uses `client: "react-query"` with `httpClient: "fetch"`: each tag file exports the plain `fetch` functions (for Server Components) and the hooks / query-option builders (for client components). Operations with a `cursor` parameter also get an infinite query (`useInfinite`, ADR 3).
- One `QueryClient` per browser session, created in `app/providers.tsx` and provided from `app/layout.tsx`. Its default `staleTime` is 60 s so server-rendered `initialData` is not refetched as soon as it hydrates.

## Consequences
- Pagination, retries, request deduplication and cache invalidation come from the library instead of per-component code.
- Failed client requests are retried (TanStack's default: 3 times, with backoff) before an error shows.
- A query refetches when it is stale and the window regains focus; for an infinite list that refetches every loaded page.
- `@tanstack/react-query` is a runtime dependency of the web app.
