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
import type { Inbox } from "./inbox";

export interface Credentials {
  email: string;
  password: string;
}

// Through the API, not the forms: only the signup and login specs test those (ADR 0015).
export class Accounts {
  constructor(
    private readonly request: APIRequestContext,
    private readonly inbox: Inbox,
  ) {}

  // Unique, so tests never collide and the database needs no reset.
  static newCredentials(): Credentials {
    return {
      email: `e2e-${randomUUID()}@example.com`,
      password: "correct horse battery staple",
    };
  }

  async createConfirmed(): Promise<Credentials> {
    const credentials = Accounts.newCredentials();
    const register = await this.request.post(getPostAuthRegisterUrl(), {
      data: credentials satisfies RegisterRequest,
    });
    expect(register.ok()).toBe(true);
    const params = await this.inbox.linkParams(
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

  // The session cookie lands in this request context.
  async logIn(credentials: Credentials) {
    const login = await this.request.post(
      getPostAuthLoginUrl({ useCookies: true }),
      { data: credentials satisfies LoginRequest },
    );
    expect(login.ok()).toBe(true);
  }
}
