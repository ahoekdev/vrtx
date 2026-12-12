import type { LodgeSlice } from "./__generated__/api.schemas";

// Orval generates no paging for infinite queries; the server prefetch and useGetLodgesInfinite share this one.
export const lodgesPaging = {
  initialPageParam: undefined,
  getNextPageParam: (last: LodgeSlice) => last.nextCursor ?? undefined,
};
