import { expect, type Page } from "@playwright/test";
import { test as base } from "./user";

interface LoggedInPageFixtures {
  // The page, logged in as `user`: its browser context holds the session cookie.
  loggedInPage: Page;
}

// Through the API, not the login form: only login.spec.ts drives that (ADR 0015).
export const test = base.extend<LoggedInPageFixtures>({
  loggedInPage: async ({ page, user }, use) => {
    // The page's request shares the context's cookies, so the session cookie lands in the browser.
    const login = await page.request.post("/api/auth/login", {
      params: { useCookies: true },
      data: user,
    });
    expect(login.ok()).toBe(true);
    await use(page);
  },
});
