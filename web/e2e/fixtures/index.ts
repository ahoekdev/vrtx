import path from "node:path";
import { request, test as base } from "@playwright/test";
import type { RegisterRequest } from "@/lib/api/__generated__/api.schemas";
import { Accounts } from "./accounts";
import { Inbox } from "./inbox";
import { LoginPage } from "./login-page";
import { SignupPage } from "./signup-page";

export { expect } from "@playwright/test";

interface Account extends RegisterRequest {
  storageStatePath: string;
}

interface TestFixtures {
  signupPage: SignupPage;
  loginPage: LoginPage;
  newCredentials: RegisterRequest;
}

interface WorkerFixtures {
  account: Account;
  inbox: Inbox;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Logged in by default; a logged-out spec uses test.use({ storageState: { cookies: [], origins: [] } }).
  storageState: async ({ account }, use) => {
    await use(account.storageStatePath);
  },
  // Playwright's "one account per parallel worker": no two workers share an account's data (ADR 0015).
  account: [
    async ({ inbox }, use, workerInfo) => {
      const context = await request.newContext({ storageState: undefined });
      const accounts = new Accounts(context, inbox);
      const credentials = await accounts.createConfirmed();
      await accounts.logIn(credentials);
      const storageStatePath = path.join(
        workerInfo.project.outputDir,
        `.auth/${workerInfo.parallelIndex}.json`,
      );
      await context.storageState({ path: storageStatePath });
      await context.dispose();
      await use({ ...credentials, storageStatePath });
    },
    { scope: "worker" },
  ],
  signupPage: async ({ page }, use) => {
    await use(new SignupPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  // Worker-scoped, so the account setup and the tests share one.
  inbox: [
    async ({}, use) => {
      const context = await request.newContext({ storageState: undefined });
      await use(new Inbox(context));
      await context.dispose();
    },
    { scope: "worker" },
  ],
  newCredentials: async ({}, use) => {
    await use(Accounts.newCredentials());
  },
});
