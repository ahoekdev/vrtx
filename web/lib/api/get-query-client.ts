import { QueryClient, environmentManager } from "@tanstack/react-query";

function makeQueryClient() {
  // staleTime > 0 so the browser does not refetch what the server just prefetched.
  return new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000 } },
  });
}

let browserQueryClient: QueryClient | undefined;

// Server: a new client per request, so no data leaks between users. Browser: one client, kept if React suspends on first render.
export function getQueryClient() {
  if (environmentManager.isServer()) {
    return makeQueryClient();
  }
  return (browserQueryClient ??= makeQueryClient());
}
