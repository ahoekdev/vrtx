import { defineConfig } from "@playwright/test";

// The tests run their own API and web app on these ports, against the vrtx_e2e database, so dev servers on 5080 and 3000
// and the dev database stay untouched (ADR 0015).
const API_URL = "http://localhost:5081";
const WEB_URL = "http://localhost:3001";

// The generated URL builders (Orval, ADR 0007) put API_URL in front of their paths when they run in Node: fixtures
// use them to prepare a test through this API directly, before its browser part begins (ADR 0015).
process.env.API_URL = API_URL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a flaky test fails and gets fixed instead of passing on its second try.
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: WEB_URL, trace: "retain-on-failure" },
  webServer: [
    {
      name: "API",
      command: "dotnet run --project ../api/Vrtx.Api --no-launch-profile",
      url: `${API_URL}/health`,
      timeout: 180_000,
      reuseExistingServer: !process.env.CI,
      env: {
        // Development sends mail over SMTP to Mailpit (ADR 0012).
        ASPNETCORE_ENVIRONMENT: "Development",
        ASPNETCORE_URLS: API_URL,
        ConnectionStrings__Default:
          "Host=localhost;Port=5432;Database=vrtx_e2e;Username=vrtx;Password=vrtx",
        Web__BaseUrl: WEB_URL,
      },
    },
    {
      name: "Web",
      // A production build, as on Railway; the /api rewrite is fixed at build time from API_URL.
      command: "npm run build && npm run start -- --port 3001",
      url: WEB_URL,
      timeout: 300_000,
      reuseExistingServer: !process.env.CI,
      env: { API_URL },
    },
  ],
});
