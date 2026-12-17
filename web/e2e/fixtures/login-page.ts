import type { Locator, Page } from "@playwright/test";

import type { RegisterRequest } from "@/lib/api/__generated__/api.schemas";

export class LoginPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Log in" });
    this.email = page.getByLabel("Email");
    this.password = page.getByLabel("Password");
    this.submit = page.getByRole("button", { name: "Log in" });
  }

  async goto() {
    await this.page.goto("/login");
  }

  async logIn({ email, password }: RegisterRequest) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
