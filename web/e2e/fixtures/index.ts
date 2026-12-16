import { test as base, type Page } from "@playwright/test";
import { Mailpit } from "./mailpit";
import { type User, Users } from "./users";

export { expect } from "@playwright/test";
export type { User } from "./users";

interface Fixtures {
  mailpit: Mailpit;
  users: Users;
  // A fresh account with its email confirmed, not logged in.
  user: User;
  // The page, logged in as `user`: its browser context holds the session cookie.
  loggedInPage: Page;
}

// Specs import `test` and `expect` from here; the classes live one per file next to it (ADR 0015).
export const test = base.extend<Fixtures>({
  mailpit: async ({ request }, use) => {
    await use(new Mailpit(request));
  },
  users: async ({ request, mailpit }, use) => {
    await use(new Users(request, mailpit));
  },
  user: async ({ users }, use) => {
    await use(await users.confirmed());
  },
  loggedInPage: async ({ page, users, user }, use) => {
    await users.logIn(page.request, user);
    await use(page);
  },
});
