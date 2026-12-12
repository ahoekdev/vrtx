import type { OverrideOutput } from "orval";

export const override: OverrideOutput = {
  fetch: {
    includeHttpResponseReturnType: false,
    forceSuccessResponse: true,
  },
  // An operation with a `cursor` param also gets a useInfinite* hook (ADR 0003 pagination).
  // Operation id, not the URL: the URL holds the base URL, which differs on server and browser and would break hydration.
  query: {
    useInfinite: true,
    useInfiniteQueryParam: "cursor",
    useOperationIdAsQueryKey: true,
  },
};
