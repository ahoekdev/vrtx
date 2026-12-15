import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

// Mailpit from docker-compose.yml catches the mail the API sends (ADR 0012).
const mailpitUrl = "http://localhost:8025";

// A fresh address per test, so tests never collide and the database needs no reset.
function newEmail() {
  return `e2e-${randomUUID()}@example.com`;
}

async function signUp(page: Page, email: string) {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("correct horse battery staple");
  await page.getByRole("button", { name: "Sign up" }).click();
}

test("a new user confirms their email with the link from the mail", async ({
  page,
  request,
}) => {
  const email = newEmail();
  await signUp(page, email);
  await expect(page.getByText(`Check your inbox at ${email}`)).toBeVisible();

  // The mail is sent while the request runs, but Mailpit may index it a moment later.
  let messageId = "";
  await expect
    .poll(async () => {
      const search = await request.get(`${mailpitUrl}/api/v1/search`, {
        params: { query: `to:"${email}"` },
      });
      messageId = (await search.json()).messages[0]?.ID ?? "";
      return messageId;
    })
    .not.toBe("");
  const message = await request.get(
    `${mailpitUrl}/api/v1/message/${messageId}`,
  );
  const text: string = (await message.json()).Text;
  const link = /http\S+\/confirm\?\S+/.exec(text)?.[0] ?? "";
  expect(link).not.toBe("");

  await page.goto(link);
  await expect(
    page.getByText("Your email address is confirmed."),
  ).toBeVisible();
});

test("signing up with a registered email shows the error on the email field", async ({
  page,
}) => {
  const email = newEmail();
  await signUp(page, email);
  await expect(page.getByText(`Check your inbox at ${email}`)).toBeVisible();

  // The form resets after a successful signup; send the same address again.
  await signUp(page, email);
  // The error belongs to the field (its description), not to the form.
  // Identity's own wording, pinned on purpose: a change in it should fail here.
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription(
    `Username '${email}' is already taken.`,
  );
});

test("a confirm link with a bad code says it is invalid", async ({ page }) => {
  await page.goto(`/confirm?userId=${randomUUID()}&code=bad`);
  await expect(
    page.getByText("This confirmation link is invalid or has expired."),
  ).toBeVisible();
});
