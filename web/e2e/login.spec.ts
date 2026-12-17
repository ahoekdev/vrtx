import { expect, test } from "./fixtures";

test.use({ storageState: { cookies: [], origins: [] } });

test("a confirmed user logs in and lands on the homepage, logged in", async ({
  page,
  loginPage,
  account,
}) => {
  await loginPage.goto();
  await loginPage.logIn(account);
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
});
