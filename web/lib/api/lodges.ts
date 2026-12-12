import type { LodgeSlice } from "./__generated__/api.schemas";
import { getGetLodgesInfiniteQueryOptions } from "./__generated__/lodges/lodges";

// Orval generates no paging for infinite queries; the server prefetch and useGetLodgesInfinite share this one.
export const lodgesPaging = {
  initialPageParam: undefined,
  getNextPageParam: (last: LodgeSlice) => last.nextCursor ?? undefined,
};

// For the server prefetch, which can't call a hook.
export const lodgesInfiniteOptions = () =>
  getGetLodgesInfiniteQueryOptions(undefined, { query: lodgesPaging });
