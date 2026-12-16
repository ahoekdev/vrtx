import { randomUUID } from "node:crypto";
import { expect, type APIRequestContext, type Page } from "@playwright/test";

// Mailpit from docker-compose.yml catches the mail the API sends (ADR 0012).
const MAILPIT_URL = "http://localhost:8025";
export const PASSWORD = "correct horse battery staple";

// A fresh address per test, so tests never collide and the database needs no reset.
export function newEmail() {
  return `e2e-${randomUUID()}@example.com`;
}

export async function signUp(page: Page, email: string) {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign up" }).click();
}

// Opens the confirmation mail as a mail client would and clicks its link, like a user.
export async function confirmEmail(
  page: Page,
  request: APIRequestContext,
  email: string,
) {
  // The mail is sent while the request runs, but Mailpit may index it a moment later.
  let messageId = "";
  await expect
    .poll(async () => {
      const search = await request.get(`${MAILPIT_URL}/api/v1/search`, {
        params: { query: `to:"${email}"` },
      });
      messageId = (await search.json()).messages[0]?.ID ?? "";
      return messageId;
    })
    .not.toBe("");
  await page.goto(`${MAILPIT_URL}/view/${messageId}.html`);
  await page.getByRole("link", { name: "Confirm your email address" }).click();
  await expect(
    page.getByText("Your email address is confirmed."),
  ).toBeVisible();
}
