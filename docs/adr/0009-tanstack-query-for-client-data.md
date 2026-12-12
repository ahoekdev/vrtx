# 9. Server Components prefetch; TanStack Query owns client-side data

## Status
Accepted. Amends ADR 7: Orval now generates TanStack Query hooks next to the `fetch` functions.

## Context
`LodgeList` managed its own `useState` + `fetch` for loading, errors and the cursor. More client-side data work is coming (lists, mutations, cache invalidation), and hand-rolling that per component repeats the same state machine and has no shared cache.

## Decision
- **Server Components fetch the first render** by prefetching into a per-request `QueryClient` and passing it to the client with `dehydrate` + `<HydrationBoundary>` (TanStack's Advanced SSR guide). The first page is in the HTML.
- **TanStack Query handles everything after that** in the browser: pagination, mutations, refetching. No component keeps fetch state in `useState`.
- Not `initialData`: it never replaces data already in the client cache, even when the server has fresher data, and it loses when the server fetched. Hydration merges by update time, and any component can read the query without prop drilling.
- Orval uses `client: "react-query"` with `httpClient: "fetch"`. Each tag file exports plain `fetch` functions, hooks and query-option builders. Operations with a `cursor` parameter also get an infinite and a suspense-infinite query (ADR 3).
- Query keys use the operation id (`useOperationIdAsQueryKey`), not the URL. The URL contains the base URL, which is different on the server and in the browser (ADR 7), so a URL key would never match and the browser would refetch.
- Orval generates no paging for infinite queries, so `lib/api/lodges.ts` defines it once (`lodgesPaging`). The server prefetch builds its options from it, and client components pass it to the generated suspense hook (`useGetLodgesSuspenseInfinite`), whose `data` is always defined. Key and paging cannot drift.
- One definition of "server": TanStack's `environmentManager.isServer()` chooses both the base URL (inlined into the generated client by Orval's `baseUrl.runtime`) and the `QueryClient`.
- `lib/api/get-query-client.ts`: a new `QueryClient` per request on the server, one per session in the browser. Default `staleTime` is 60 s so the browser does not refetch what the server just prefetched.
- A failed prefetch is not caught: the page fails to Next's error page, as before.

## Consequences
- Pagination, retries, request deduplication and cache invalidation come from the library instead of per-component code.
- Failed client requests are retried (TanStack's default: 3 times, with backoff) before an error shows.
- A query refetches when it is stale and the window regains focus; for an infinite list that refetches every loaded page.
- A query read with a suspense hook must be prefetched by its page, or it suspends and fetches on the client.
- `@tanstack/react-query` is a runtime dependency of the web app.
