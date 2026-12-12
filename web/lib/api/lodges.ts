import type { LodgeSlice } from "./__generated__/api.schemas";
import { getGetLodgesSuspenseInfiniteQueryOptions } from "./__generated__/lodges/lodges";

// Orval generates no paging for infinite queries; the server prefetch and useGetLodgesSuspenseInfinite share this one.
export const lodgesPaging = {
  initialPageParam: undefined,
  getNextPageParam: (last: LodgeSlice) => last.nextCursor ?? undefined,
};

// For the server prefetch, which can't call a hook.
export const lodgesInfiniteOptions = () => getGetLodgesSuspenseInfiniteQueryOptions(undefined, { query: lodgesPaging });
