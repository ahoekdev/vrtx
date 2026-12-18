import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";

import { getGetLodgesInfiniteQueryOptions } from "@/lib/api/__generated__/lodges/lodges";
import { getQueryClient } from "@/lib/api/get-query-client";
import { lodgesPaging } from "@/lib/api/lodges";

import LodgeList from "./lodge-list";

export default function Home() {
  return (
    <main>
      <h1>Lodges</h1>
      <Suspense fallback={<p>Loading lodges…</p>}>
        <Lodges />
      </Suspense>
    </main>
  );
}

async function Lodges() {
  const queryClient = getQueryClient();
  await queryClient.infiniteQuery(
    getGetLodgesInfiniteQueryOptions(undefined, { query: lodgesPaging }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <LodgeList />
    </HydrationBoundary>
  );
}
