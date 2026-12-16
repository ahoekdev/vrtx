import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { expect, test, type User } from "./fixtures";
import { Mailpit } from "./fixtures/mailpit";

async function signUp(page: Page, { email, password }: User) {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign up" }).click();
}

test("a new user confirms their email with the link from the mail", async ({
  page,
  request,
  users,
}) => {
  const user = users.credentials();
  await signUp(page, user);
  await expect(
    page.getByText(`Check your inbox at ${user.email}`),
  ).toBeVisible();

  // Open the mail as a mail client would and click its link, like a user.
  await page.goto(await new Mailpit(request).viewUrl(user.email));
  await page.getByRole("link", { name: "Confirm your email address" }).click();
  await expect(
    page.getByText("Your email address is confirmed."),
  ).toBeVisible();
});

test("signing up with a registered email shows the error on the email field", async ({
  page,
  users,
}) => {
  const user = users.credentials();
  await signUp(page, user);
  await expect(
    page.getByText(`Check your inbox at ${user.email}`),
  ).toBeVisible();

  // The form resets after a successful signup; send the same address again.
  await signUp(page, user);
  // The error belongs to the field (its description), not to the form.
  // Identity's own wording, pinned on purpose: a change in it should fail here.
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription(
    `Username '${user.email}' is already taken.`,
  );
});

test("a confirm link with a bad code says it is invalid", async ({ page }) => {
  await page.goto(`/confirm?userId=${randomUUID()}&code=bad`);
  await expect(
    page.getByText("This confirmation link is invalid or has expired."),
  ).toBeVisible();
});
