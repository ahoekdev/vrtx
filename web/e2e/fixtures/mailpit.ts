import { expect, type APIRequestContext } from "@playwright/test";
import { parse } from "node-html-parser";

// Mailpit from docker-compose.yml catches the mail the API sends (ADR 0012). Used through its API only, by the
// fixtures; no spec drives Mailpit's own pages (ADR 0015).
export class Mailpit {
  private static readonly apiUrl = "http://localhost:8025/api/v1";

  constructor(private readonly request: APIRequestContext) {}

  // The HTML of the mail sent to `email`, as our API wrote it.
  async html(email: string): Promise<string> {
    const message = await this.request.get(
      `${Mailpit.apiUrl}/message/${await this.messageId(email)}`,
    );
    return (await message.json()).HTML;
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

  private async messageId(email: string): Promise<string> {
    // The mail is sent while the request runs, but Mailpit may index it a moment later.
    let id = "";
    await expect
      .poll(async () => {
        const search = await this.request.get(`${Mailpit.apiUrl}/search`, {
          params: { query: `to:"${email}"` },
        });
        id = (await search.json()).messages[0]?.ID ?? "";
        return id;
      })
      .not.toBe("");
    return id;
  }
}
