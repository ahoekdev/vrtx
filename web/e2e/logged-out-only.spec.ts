import { sessionCookie } from "@/lib/api/session-cookie";
import { expect, test } from "./fixtures";

// Logged in as the worker's account (the default). The redirect arrives inside the streamed page (ADR 0020), so the
// URL changes after the response.
test("a logged-in user opening /login lands on the homepage", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(page).toHaveURL("/");
});

test("a logged-in user opening /signup lands on the homepage", async ({
  page,
}) => {
  await page.goto("/signup");
  await expect(page).toHaveURL("/");
});

test.describe("with a session cookie the API no longer accepts", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  // The web skips the API only when the cookie is missing; a cookie the API rejects must still show the form.
  test("the login page still shows the form", async ({
    page,
    context,
    baseURL,
    loginPage,
  }) => {
    await context.addCookies([
      {
        name: sessionCookie,
        value: "expired",
        url: baseURL,
      },
    ]);
    await loginPage.goto();
    await expect(loginPage.heading).toBeVisible();
    await expect(page).toHaveURL("/login");
  });
});
