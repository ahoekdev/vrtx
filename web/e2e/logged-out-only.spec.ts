import { expect, test } from "@playwright/test";
import { confirmEmail, newEmail, PASSWORD, signUp } from "./users";

test("a logged-in user opening login or signup lands on the homepage", async ({
  page,
  request,
}) => {
  const email = newEmail();
  await signUp(page, email);
  await confirmEmail(page, request, email);
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL("/");

  // The redirect arrives inside the streamed page (ADR 0020), so the URL changes after the response.
  for (const path of ["/login", "/signup"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/");
  }
});

// The web skips the API only when the cookie is missing; a cookie the API rejects must still show the form.
test("a session cookie the API no longer accepts still gets the login form", async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    {
      name: ".AspNetCore.Identity.Application",
      value: "expired",
      url: baseURL,
    },
  ]);
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  await expect(page).toHaveURL("/login");
});
