import { randomUUID } from "node:crypto";
import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

export { expect };

// Mailpit from docker-compose.yml catches the mail the API sends (ADR 0012).
const MAILPIT_URL = "http://localhost:8025";
export const PASSWORD = "correct horse battery staple";

interface User {
  email: string;
  password: string;
}

interface Mailpit {
  // The id of the mail sent to `email`, waiting for Mailpit to index it.
  messageId(email: string): Promise<string>;
  // The link in that mail, as the user would follow it.
  link(email: string): Promise<URL>;
}

interface Fixtures {
  mailpit: Mailpit;
  // A fresh account with its email confirmed, not logged in.
  user: User;
  // The page, logged in as `user`: its browser context holds the session cookie.
  loggedInPage: Page;
}

// A fresh address per test, so tests never collide and the database needs no reset.
export function newEmail() {
  return `e2e-${randomUUID()}@example.com`;
}

function mailpitFor(request: APIRequestContext): Mailpit {
  async function messageId(email: string) {
    // The mail is sent while the request runs, but Mailpit may index it a moment later.
    let id = "";
    await expect
      .poll(async () => {
        const search = await request.get(`${MAILPIT_URL}/api/v1/search`, {
          params: { query: `to:"${email}"` },
        });
        id = (await search.json()).messages[0]?.ID ?? "";
        return id;
      })
      .not.toBe("");
    return id;
  }
  return {
    messageId,
    async link(email) {
      const message = await request.get(
        `${MAILPIT_URL}/api/v1/message/${await messageId(email)}`,
      );
      const href = /href="([^"]+)"/.exec((await message.json()).HTML)?.[1];
      expect(href, `a link in the mail to ${email}`).toBeDefined();
      return new URL(href!.replaceAll("&amp;", "&"));
    },
  };
}

// Setup goes through the API the web app calls, not the forms: only the spec for a page drives its form (ADR 0015).
export const test = base.extend<Fixtures>({
  mailpit: async ({ request }, use) => {
    await use(mailpitFor(request));
  },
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
