import { test as base, expect } from "@playwright/test";

// Mailpit from docker-compose.yml catches the mail the API sends (ADR 0012).
export const MAILPIT_URL = "http://localhost:8025";

interface Mailpit {
  // The id of the mail sent to `email`, waiting for Mailpit to index it.
  messageId(email: string): Promise<string>;
  // The link in that mail, as the user would follow it.
  link(email: string): Promise<URL>;
}

interface MailpitFixtures {
  mailpit: Mailpit;
}

export const test = base.extend<MailpitFixtures>({
  mailpit: async ({ request }, use) => {
    async function messageId(email: string) {
      // The mail is sent while the request runs, but Mailpit may index it a moment later.
      let id = "";
      await expect
        .poll(async () => {
          const search = await request.get(`${MAILPIT_URL}/api/v1/search`, {
            params: { query: `to:"${email}"` },
          });
          id = (await search.json()).messages[0]?.ID ?? "";
          return id;
        })
        .not.toBe("");
      return id;
    }
    await use({
      messageId,
      async link(email) {
        const message = await request.get(
          `${MAILPIT_URL}/api/v1/message/${await messageId(email)}`,
        );
        const href = /href="([^"]+)"/.exec((await message.json()).HTML)?.[1];
        expect(href, `a link in the mail to ${email}`).toBeDefined();
        return new URL(href!.replaceAll("&amp;", "&"));
      },
    });
  },
});
