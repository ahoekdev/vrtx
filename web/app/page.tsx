import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/api/get-query-client";
import { lodgesInfiniteOptions } from "@/lib/api/lodges";
import LodgeList from "./lodge-list";

// Railway's private network is unreachable at build time, so render per request.
export const dynamic = "force-dynamic";

export default async function Home() {
  const queryClient = getQueryClient();
  // No .catch: an API failure still shows Next's error page, as before.
  await queryClient.infiniteQuery(lodgesInfiniteOptions());

  return (
    <main>
      <h1>Lodges</h1>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <LodgeList />
      </HydrationBoundary>
    </main>
  );
}
