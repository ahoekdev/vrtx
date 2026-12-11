"use client";

import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { lodgesInfiniteOptions } from "@/lib/api/lodges";

export default function LodgeList() {
  // Suspense variant: the page prefetches the first page, so data is always defined here.
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useSuspenseInfiniteQuery(lodgesInfiniteOptions());

  return (
    <>
      <ul>
        {data.pages.flatMap((page) => page.items).map((l) => (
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
