import path from "node:path";
import { request, test as base } from "@playwright/test";
import { Accounts, type Credentials } from "./accounts";
import { Inbox } from "./inbox";
import { LoginPage } from "./login-page";
import { SignupPage } from "./signup-page";

export { expect } from "@playwright/test";

// The worker's account, and the file holding its logged-in browser state.
interface Account extends Credentials {
  storageStatePath: string;
}

interface TestFixtures {
  signupPage: SignupPage;
  loginPage: LoginPage;
  // A fresh address and password, not registered yet.
  newCredentials: Credentials;
}

interface WorkerFixtures {
  account: Account;
  inbox: Inbox;
}

// Specs import `test` and `expect` from here; the classes live one per file next to it (ADR 0015).
export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Tests start logged in as the worker's account. A logged-out spec resets it:
  // test.use({ storageState: { cookies: [], origins: [] } }).
  storageState: async ({ account }, use) => {
    await use(account.storageStatePath);
  },
  // One account per parallel worker, created and logged in through the API (Playwright's "one account per parallel
  // worker" pattern): tests that change what an account owns never share it with another worker (ADR 0015).
  account: [
    async ({ inbox }, use, workerInfo) => {
      // Starts without cookies, so the login begins logged out (as in the docs' pattern).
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
  // One per worker, with its own request context: the account setup (worker) and the tests share it.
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
