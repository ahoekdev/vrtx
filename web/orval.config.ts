import { defineConfig } from "orval";

// Generated from the API's committed spec (ADR 0007). Output is gitignored and regenerated on `npm install`.
export default defineConfig({
  api: {
    input: "../api/Vrtx.Api/openapi.json",
    output: {
      target: "lib/api/__generated__/api.ts",
      client: "fetch",
      // The server calls the API directly; the browser goes through the /api rewrite in next.config.ts.
      baseUrl: { runtime: `(typeof window === "undefined" ? process.env.API_URL : "/api")` },
      override: { fetch: { includeHttpResponseReturnType: false, forceSuccessResponse: true } },
    },
  },
});
