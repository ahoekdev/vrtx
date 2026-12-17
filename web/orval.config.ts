import { defineConfig } from "orval";

import { override } from "./orval.overrides";

// Generated from openapi.json, which the API build writes (ADR 0007). Output is gitignored and regenerated on `npm install`.
export default defineConfig({
  api: {
    input: "openapi.json",
    output: {
      target: "lib/api/__generated__/api.ts",
      mode: "tags-split",
      client: "react-query",
      httpClient: "fetch",
      // Formatted like the rest of the web app, for reading.
      formatter: "prettier",
      // The server calls the API directly; the browser goes through the /api rewrite in next.config.ts.
      baseUrl: {
        runtime: 'environmentManager.isServer() ? process.env.API_URL : "/api"',
        imports: [
          { name: "environmentManager", importPath: "@tanstack/react-query" },
        ],
      },
      override,
    },
  },
  // Zod schemas for the same operations, next to the client (`auth/auth.zod.ts`): request bodies carry the API's rules.
  apiZod: {
    input: "openapi.json",
    output: {
      target: "lib/api/__generated__/api.ts",
      mode: "tags-split",
      client: "zod",
      fileExtension: ".zod.ts",
      formatter: "prettier",
    },
  },
});
