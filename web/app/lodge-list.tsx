"use client";

import { useGetLodgesInfinite } from "@/lib/api/__generated__/lodges/lodges";
import { lodgesPaging } from "@/lib/api/lodges";

export default function LodgeList() {
  // The page prefetches the first page, so data is there on first render; the type still allows undefined.
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetLodgesInfinite(undefined, { query: lodgesPaging });

  return (
    <>
      <ul>
        {data?.pages
          .flatMap((page) => page.items)
          .map((l) => (
            <li key={l.id}>{l.name}</li>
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
