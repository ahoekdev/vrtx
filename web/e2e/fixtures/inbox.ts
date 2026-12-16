import type { Page } from "@playwright/test";
import type { Mailpit } from "./mailpit";

// Opens a mail in the page the way a mail client shows it, so a test can click its links.
export class Inbox {
  constructor(
    private readonly page: Page,
    private readonly mailpit: Mailpit,
  ) {}

  // The mail's HTML, and that its link can be clicked, are ours to test; Mailpit's viewer around it is not, so the
  // page renders only our HTML (setContent) instead of opening the mail in Mailpit (ADR 0015).
  async open(email: string) {
    await this.page.setContent(await this.mailpit.html(email));
  }
}
