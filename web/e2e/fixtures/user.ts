import { randomUUID } from "node:crypto";
import { expect } from "@playwright/test";
import { test as base } from "./mailpit";

export const PASSWORD = "correct horse battery staple";

export interface User {
  email: string;
  password: string;
}

interface UserFixtures {
  // A fresh account with its email confirmed, not logged in.
  user: User;
}

// A fresh address per test, so tests never collide and the database needs no reset.
export function newEmail() {
  return `e2e-${randomUUID()}@example.com`;
}

// Through the API the web app calls, not the signup form: only signup.spec.ts drives that (ADR 0015).
export const test = base.extend<UserFixtures>({
  user: async ({ request, mailpit }, use) => {
    const user = { email: newEmail(), password: PASSWORD };
    expect(
      (await request.post("/api/auth/register", { data: user })).ok(),
    ).toBe(true);
    const link = await mailpit.link(user.email);
    expect(
      (await request.get(`/api/auth/confirmEmail${link.search}`)).ok(),
    ).toBe(true);
    await use(user);
  },
});
