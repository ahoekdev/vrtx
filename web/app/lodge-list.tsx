"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import type { LodgeSlice } from "@/lib/api/__generated__/api.schemas";
import { getGetLodgesInfiniteQueryOptions } from "@/lib/api/__generated__/lodges/lodges";

export default function LodgeList({ initial }: { initial: LodgeSlice }) {
  // The options builder, not useGetLodgesInfinite: Orval types that hook's initialData as one page, not InfiniteData.
  // Its return type also drops "initialData is defined", hence data?.
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } = useInfiniteQuery(
    getGetLodgesInfiniteQueryOptions(undefined, {
      query: {
        initialPageParam: undefined,
        getNextPageParam: (last) => last.nextCursor ?? undefined,
        initialData: { pages: [initial], pageParams: [undefined] },
      },
    }),
  );

  return (
    <>
      <ul>
        {data?.pages.flatMap((page) => page.items).map((l) => (
          <li key={l.id}>
            {l.name}
          </li>
        ))}
      </ul>
      {isFetchNextPageError && <p role="alert">Could not load more lodges.</p>}
      {hasNextPage && (
        <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          Load more
        </button>
      )}
    </>
  );
}
