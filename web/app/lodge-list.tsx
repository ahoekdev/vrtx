"use client";

import { useGetLodgesInfinite } from "@/lib/api/__generated__/lodges/lodges";
import { lodgesPaging } from "@/lib/api/lodges";

export default function LodgeList() {
  const getLodgesInfinite = useGetLodgesInfinite(undefined, {
    query: lodgesPaging,
  });

  return (
    <>
      <ul>
        {getLodgesInfinite.data?.pages
          .flatMap((page) => page.items)
          .map((l) => (
            <li key={l.id}>{l.name}</li>
          ))}
      </ul>
      {getLodgesInfinite.isFetchNextPageError && (
        <p role="alert">Could not load more lodges.</p>
      )}
      {getLodgesInfinite.hasNextPage && (
        <button
          onClick={() => getLodgesInfinite.fetchNextPage()}
          disabled={getLodgesInfinite.isFetchingNextPage}
        >
          Load more
        </button>
      )}
    </>
  );
}
