import { mergeTests } from "@playwright/test";
import { test as loggedInPage } from "./logged-in-page";
import { test as mailpit } from "./mailpit";
import { test as user } from "./user";

// Specs import `test` and `expect` from here: one file per fixture, merged (ADR 0015).
export { expect } from "@playwright/test";
export { MAILPIT_URL } from "./mailpit";
export { newEmail, PASSWORD } from "./user";
export const test = mergeTests(mailpit, user, loggedInPage);
