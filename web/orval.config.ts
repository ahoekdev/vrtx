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
      // Formatted like the rest of the web app, for reading; the check in CI covers it too.
      formatter: "prettier",
      // The server calls the API directly; the browser goes through the /api rewrite in next.config.ts.
      baseUrl: {
        runtime: 'environmentManager.isServer() ? process.env.API_URL : "/api"',
        imports: [
          { name: "environmentManager", importPath: "@tanstack/react-query" },
        ],
      },
      override: {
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
      },
    },
  },
});
