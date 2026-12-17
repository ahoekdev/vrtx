import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { parse } from "node-html-parser";

// The mail the API sends, caught by Mailpit from docker-compose.yml (ADR 0012) and read through Mailpit's API only;
// no spec drives Mailpit's own pages (ADR 0015). One per worker, shared by the account setup and the tests.
export class Inbox {
  private static readonly apiUrl = "http://localhost:8025/api/v1";

  constructor(private readonly request: APIRequestContext) {}

  // Renders the mail sent to `email` in `page`, so a test clicks its link the way a person would. The mail's HTML
  // and its link are ours to test; Mailpit's viewer around it is not, so the page gets only our HTML (setContent).
  async open(page: Page, email: string) {
    await page.setContent(await this.html(email));
  }

  // The query parameters of the link named `linkText` in the mail sent to `email`: what the API needs from it. Parsed
  // in Node, not in a page: preparing a test needs no browser, and the parser decodes the href as a browser would.
  async linkParams(email: string, linkText: string): Promise<URLSearchParams> {
    const href = parse(await this.html(email))
      .querySelectorAll("a")
      .find((link) => link.text.trim() === linkText)
      ?.getAttribute("href");
    expect(href, `a link "${linkText}" in the mail to ${email}`).toBeDefined();
    return new URL(href!).searchParams;
  }

  // The HTML of the mail sent to `email`, as our API wrote it.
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
        id = (await search.json()).messages[0]?.ID ?? "";
        return id;
      })
      .not.toBe("");
    return id;
  }
}
