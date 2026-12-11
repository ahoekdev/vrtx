import { defineConfig } from "orval";

// Generated from openapi.json, which the API build writes (ADR 0007). Output is gitignored and regenerated on `npm install`.
export default defineConfig({
  api: {
    input: "openapi.json",
    output: {
      target: "lib/api/__generated__/api.ts",
      mode: "tags-split",
      client: "fetch",
      // The server calls the API directly; the browser goes through the /api rewrite in next.config.ts.
      baseUrl: { runtime: `(typeof window === "undefined" ? process.env.API_URL : "/api")` },
      override: { fetch: { includeHttpResponseReturnType: false, forceSuccessResponse: true } },
    },
  },
});
