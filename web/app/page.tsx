import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/api/get-query-client";
import { getGetLodgesInfiniteQueryOptions } from "@/lib/api/__generated__/lodges/lodges";
import { lodgesPaging } from "@/lib/api/lodges";
import LodgeList from "./lodge-list";

// Railway's private network is unreachable at build time, so render per request.
export const dynamic = "force-dynamic";

export default async function Home() {
  const queryClient = getQueryClient();
  await queryClient.infiniteQuery(
    getGetLodgesInfiniteQueryOptions(undefined, { query: lodgesPaging }),
  );

  return (
    <main>
      <h1>Lodges</h1>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <LodgeList />
      </HydrationBoundary>
    </main>
  );
}
