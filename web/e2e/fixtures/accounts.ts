import { randomUUID } from "node:crypto";
import { expect, type APIRequestContext } from "@playwright/test";
import type {
  LoginRequest,
  RegisterRequest,
} from "@/lib/api/__generated__/api.schemas";
import {
  getMapIdentityApiAuthConfirmEmailUrl,
  getPostAuthLoginUrl,
  getPostAuthRegisterUrl,
} from "@/lib/api/__generated__/auth/auth";
import { Mailpit } from "./mailpit";

export interface Credentials {
  email: string;
  password: string;
}

// Accounts straight through the API, with the generated URL builders: setup only prepares state, and the signup and
// login specs test the forms and the web's /api rewrite (ADR 0015).
export class Accounts {
  private readonly mailpit: Mailpit;

  constructor(private readonly request: APIRequestContext) {
    this.mailpit = new Mailpit(request);
  }

  // A fresh address each time, so tests never collide and the database needs no reset.
  static newCredentials(): Credentials {
    return {
      email: `e2e-${randomUUID()}@example.com`,
      password: "correct horse battery staple",
    };
  }

  // Registers a fresh account and confirms it with the link from its mail.
  async createConfirmed(): Promise<Credentials> {
    const credentials = Accounts.newCredentials();
    const register = await this.request.post(getPostAuthRegisterUrl(), {
      data: credentials satisfies RegisterRequest,
    });
    expect(register.ok()).toBe(true);
    const params = await this.mailpit.linkParams(
      credentials.email,
      "Confirm your email address",
    );
    const userId = params.get("userId");
    const code = params.get("code");
    expect(userId && code, "userId and code in the confirm link").toBeTruthy();
    const confirm = await this.request.get(
      getMapIdentityApiAuthConfirmEmailUrl({ userId: userId!, code: code! }),
    );
    expect(confirm.ok()).toBe(true);
    return credentials;
  }

  // Logs in; the session cookie lands in this request context's storage state.
  async logIn(credentials: Credentials) {
    const login = await this.request.post(
      getPostAuthLoginUrl({ useCookies: true }),
      { data: credentials satisfies LoginRequest },
    );
    expect(login.ok()).toBe(true);
  }
}
