"use client";

import { useGetLodgesSuspenseInfinite } from "@/lib/api/__generated__/lodges/lodges";
import { lodgesPaging } from "@/lib/api/lodges";

export default function LodgeList() {
  // Suspense variant: the page prefetches the first page, so data is always defined here.
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useGetLodgesSuspenseInfinite(undefined, { query: lodgesPaging });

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
