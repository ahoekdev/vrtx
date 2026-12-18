import { defineConfig } from "vitest/config";

// Unit tests run in Node (ADR 0018); tsconfig.json's paths resolve the `@/` imports.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  // Only `*.test.ts`: Vitest's default also collects `*.spec.ts`, which are the Playwright tests in e2e/ (ADR 0015).
  test: { include: ["**/*.test.ts"] },
});
