import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { parse } from "node-html-parser";

// The mail the API sends, read through Mailpit's API (ADR 0012, ADR 0015).
export class Inbox {
  private static readonly apiUrl = "http://localhost:8025/api/v1";

  constructor(private readonly request: APIRequestContext) {}

  // Only our HTML, not Mailpit's viewer: the mail and its link are ours to test.
  async open(page: Page, email: string) {
    await page.setContent(await this.html(email));
  }

  // For setup: parsed in Node, so no browser; the parser decodes the href as a browser would.
  async linkParams(email: string, linkText: string): Promise<URLSearchParams> {
    const href = parse(await this.html(email))
      .querySelectorAll("a")
      .find((link) => link.text.trim() === linkText)
      ?.getAttribute("href");

    expect(href, `a link "${linkText}" in the mail to ${email}`).toBeDefined();

    return new URL(href!).searchParams;
  }

  private async html(email: string): Promise<string> {
    const message = await this.request.get(
      `${Inbox.apiUrl}/message/${await this.messageId(email)}`,
    );

    return (await message.json()).HTML;
  }

  private async messageId(email: string): Promise<string> {
    // The mail is sent while the request runs, but Mailpit may index it a moment later.
    let id = "";

    await expect
      .poll(async () => {
        const search = await this.request.get(`${Inbox.apiUrl}/search`, {
          params: { query: `to:"${email}"` },
        });

        const {
          messages: [firstMessage],
        } = await search.json();

        id = firstMessage?.ID ?? "";

        return id;
      })
      .not.toBe("");

    return id;
  }
}
