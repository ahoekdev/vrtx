import { afterEach, expect, test, vi } from "vitest";
import { isLoggedIn } from "./auth";

// A test has no request, so no cookies to forward.
vi.mock("next/headers", () => ({
  cookies: async () => ({ toString: () => "" }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

function apiAnswers(status: number) {
  vi.stubGlobal("fetch", async () => new Response(null, { status }));
}

test("a 200 from the API means logged in", async () => {
  apiAnswers(200);
  expect(await isLoggedIn()).toBe(true);
});

// The generated client throws on any non-2xx only because of forceSuccessResponse (orval.overrides.ts).
test("a 401 from the API means logged out", async () => {
  apiAnswers(401);
  expect(await isLoggedIn()).toBe(false);
});

test("an unreachable API means logged out", async () => {
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("fetch failed");
  });
  expect(await isLoggedIn()).toBe(false);
});
