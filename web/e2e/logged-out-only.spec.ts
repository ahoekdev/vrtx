import { expect, test } from "./fixtures";

// The redirect arrives inside the streamed page (ADR 0020), so the URL changes after the response.
test("a logged-in user opening /login lands on the homepage", async ({
  loggedInPage: page,
}) => {
  await page.goto("/login");
  await expect(page).toHaveURL("/");
});

test("a logged-in user opening /signup lands on the homepage", async ({
  loggedInPage: page,
}) => {
  await page.goto("/signup");
  await expect(page).toHaveURL("/");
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
