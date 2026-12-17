import { randomUUID } from "node:crypto";

import { expect, test } from "./fixtures";

test.use({ storageState: { cookies: [], origins: [] } });

test("a new user confirms their email with the link from the mail", async ({
  page,
  signupPage,
  inbox,
  newCredentials,
}) => {
  await signupPage.goto();
  await signupPage.signUp(newCredentials);
  await expect(
    page.getByText(`Check your inbox at ${newCredentials.email}`),
  ).toBeVisible();

  await inbox.open(page, newCredentials.email);
  await page.getByRole("link", { name: "Confirm your email address" }).click();
  await expect(
    page.getByText("Your email address is confirmed."),
  ).toBeVisible();
});

test("signing up with a registered email shows the error on the email field", async ({
  page,
  signupPage,
  newCredentials,
}) => {
  await signupPage.goto();
  await signupPage.signUp(newCredentials);
  await expect(
    page.getByText(`Check your inbox at ${newCredentials.email}`),
  ).toBeVisible();

  // The form resets after a successful signup; send the same address again.
  await signupPage.signUp(newCredentials);
  // The error belongs to the field (its description), not to the form.
  // Identity's own wording, pinned on purpose: a change in it should fail here.
  await expect(signupPage.email).toHaveAccessibleDescription(
    `Username '${newCredentials.email}' is already taken.`,
  );
});

test("a confirm link with a bad code says it is invalid", async ({ page }) => {
  await page.goto(`/confirm?userId=${randomUUID()}&code=bad`);
  await expect(
    page.getByText("This confirmation link is invalid or has expired."),
  ).toBeVisible();
});
