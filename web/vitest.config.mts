import { defineConfig } from "vitest/config";

// Unit tests run in Node (ADR 0018); tsconfig.json's paths resolve the `@/` imports.
export default defineConfig({ resolve: { tsconfigPaths: true } });
