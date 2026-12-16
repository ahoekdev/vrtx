import { expect, type APIRequestContext } from "@playwright/test";

// The mail the API sends, caught by Mailpit from docker-compose.yml (ADR 0012).
export class Mailpit {
  private static readonly url = "http://localhost:8025";

  constructor(private readonly request: APIRequestContext) {}

  // The id of the mail sent to `email`, waiting for Mailpit to index it.
  async messageId(email: string) {
    // The mail is sent while the request runs, but Mailpit may index it a moment later.
    let id = "";
    await expect
      .poll(async () => {
        const search = await this.request.get(`${Mailpit.url}/api/v1/search`, {
          params: { query: `to:"${email}"` },
        });
        id = (await search.json()).messages[0]?.ID ?? "";
        return id;
      })
      .not.toBe("");
    return id;
  }

  // The mail to `email` as a mail client shows it, to open in the browser.
  async viewUrl(email: string) {
    return `${Mailpit.url}/view/${await this.messageId(email)}.html`;
  }

  // The link in the mail to `email`, as the user would follow it.
  async link(email: string) {
    const message = await this.request.get(
      `${Mailpit.url}/api/v1/message/${await this.messageId(email)}`,
    );
    const href = /href="([^"]+)"/.exec((await message.json()).HTML)?.[1];
    expect(href, `a link in the mail to ${email}`).toBeDefined();
    return new URL(href!.replaceAll("&amp;", "&"));
  }
}
