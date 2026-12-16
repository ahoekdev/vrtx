import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { confirmEmail, newEmail, signUp } from "./users";

test("a new user confirms their email with the link from the mail", async ({
  page,
  request,
}) => {
  const email = newEmail();
  await signUp(page, email);
  await expect(page.getByText(`Check your inbox at ${email}`)).toBeVisible();
  await confirmEmail(page, request, email);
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
