import type { Locator, Page } from "@playwright/test";
import type { Credentials } from "./accounts";

export class SignupPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel("Email");
    this.password = page.getByLabel("Password");
    this.submit = page.getByRole("button", { name: "Sign up" });
  }

  async goto() {
    await this.page.goto("/signup");
  }

  async signUp({ email, password }: Credentials) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
