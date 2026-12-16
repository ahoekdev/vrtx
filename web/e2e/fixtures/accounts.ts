import { randomUUID } from "node:crypto";
import { expect, type APIRequestContext } from "@playwright/test";
import { Mailpit } from "./mailpit";

export interface Credentials {
  email: string;
  password: string;
}

// Accounts through the API the web app calls, not the forms: the signup and login specs test those (ADR 0015).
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
    const register = await this.request.post("/api/auth/register", {
      data: credentials,
    });
    expect(register.ok()).toBe(true);
    const link = await this.mailpit.link(credentials.email);
    const confirm = await this.request.get(
      `/api/auth/confirmEmail${link.search}`,
    );
    expect(confirm.ok()).toBe(true);
    return credentials;
  }

  // Logs in; the session cookie lands in this request context's storage state.
  async logIn(credentials: Credentials) {
    const login = await this.request.post("/api/auth/login", {
      params: { useCookies: true },
      data: credentials,
    });
    expect(login.ok()).toBe(true);
  }
}
