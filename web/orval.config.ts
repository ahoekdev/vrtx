import { defineConfig } from "orval";

// Generated from openapi.json, which the API build writes (ADR 0007). Output is gitignored and regenerated on `npm install`.
export default defineConfig({
  api: {
    input: "openapi.json",
    output: {
      target: "lib/api/__generated__/api.ts",
      mode: "tags-split",
      client: "react-query",
      httpClient: "fetch",
      // importPath is relative to `target`; Orval adjusts it for the per-tag folders.
      baseUrl: { runtime: "apiBaseUrl", imports: [{ name: "apiBaseUrl", importPath: "../base-url" }] },
      override: {
        fetch: { includeHttpResponseReturnType: false, forceSuccessResponse: true },
        // An operation with a `cursor` param also gets a useInfinite* hook (ADR 0003 pagination).
        query: { useInfinite: true, useInfiniteQueryParam: "cursor" },
      },
    },
  },
});
