import { randomUUID } from "node:crypto";
import { expect, type APIRequestContext } from "@playwright/test";
import { Mailpit } from "./mailpit";

export interface User {
  email: string;
  password: string;
}

// Accounts through the API the web app calls, not the forms: only a page's own spec drives its form (ADR 0015).
export class Users {
  private readonly mailpit: Mailpit;

  constructor(private readonly request: APIRequestContext) {
    this.mailpit = new Mailpit(request);
  }

  // A fresh address per call, so tests never collide and the database needs no reset.
  credentials(): User {
    return {
      email: `e2e-${randomUUID()}@example.com`,
      password: "correct horse battery staple",
    };
  }

  // A fresh account with its email confirmed through the link in its mail, not logged in.
  async confirmed() {
    const user = this.credentials();
    const register = await this.request.post("/api/auth/register", {
      data: user,
    });
    expect(register.ok()).toBe(true);
    const link = await this.mailpit.link(user.email);
    const confirm = await this.request.get(
      `/api/auth/confirmEmail${link.search}`,
    );
    expect(confirm.ok()).toBe(true);
    return user;
  }

  // Logs `user` in on `request`; with a page's request, the session cookie lands in its browser context.
  async logIn(request: APIRequestContext, user: User) {
    const login = await request.post("/api/auth/login", {
      params: { useCookies: true },
      data: user,
    });
    expect(login.ok()).toBe(true);
  }
}
