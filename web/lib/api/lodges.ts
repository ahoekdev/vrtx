import { getGetLodgesSuspenseInfiniteQueryOptions } from "./__generated__/lodges/lodges";

// Shared by the server prefetch and the client hook so both use the same key and paging.
export const lodgesInfiniteOptions = () =>
  getGetLodgesSuspenseInfiniteQueryOptions(undefined, {
    query: { initialPageParam: undefined, getNextPageParam: (last) => last.nextCursor ?? undefined },
  });
