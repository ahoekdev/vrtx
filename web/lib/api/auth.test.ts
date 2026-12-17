import { afterEach, expect, test, vi } from "vitest";

import { isLoggedIn } from "./auth";
import { sessionCookie } from "./session-cookie";

// A test has no request: each test sets the cookies the visitor sends.
let sentCookies: string[] = [];
vi.mock("next/headers", () => ({
  cookies: async () => ({
    has: (name: string) => sentCookies.includes(name),
    toString: () => sentCookies.map((name) => `${name}=x`).join("; "),
  }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
  sentCookies = [];
});

function withSessionCookie() {
  sentCookies = [sessionCookie];
}

function apiAnswers(status: number) {
  vi.stubGlobal("fetch", async () => new Response(null, { status }));
}

test("a 200 from the API means logged in", async () => {
  withSessionCookie();
  apiAnswers(200);
  expect(await isLoggedIn()).toBe(true);
});

// The generated client throws on any non-2xx only because of forceSuccessResponse (orval.overrides.ts).
test("a 401 from the API means logged out", async () => {
  withSessionCookie();
  apiAnswers(401);
  expect(await isLoggedIn()).toBe(false);
});

test("an unreachable API means logged out", async () => {
  withSessionCookie();
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("fetch failed");
  });
  expect(await isLoggedIn()).toBe(false);
});

test("without the session cookie the API isn't asked", async () => {
  sentCookies = ["other"];
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect(await isLoggedIn()).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});
