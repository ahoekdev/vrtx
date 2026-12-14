import { defineConfig } from "@playwright/test";

// The tests run their own API and web app on these ports, against the vrtx_e2e database, so dev servers on 5080 and 3000
// and the dev database stay untouched (ADR 0015).
const apiUrl = "http://localhost:5081";
const webUrl = "http://localhost:3001";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries: a flaky test fails and gets fixed instead of passing on its second try.
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: webUrl, trace: "retain-on-failure" },
  webServer: [
    {
      name: "API",
      command: "dotnet run --project ../api/Vrtx.Api --no-launch-profile",
      url: `${apiUrl}/health`,
      timeout: 180_000,
      reuseExistingServer: !process.env.CI,
      env: {
        // Development sends mail over SMTP to Mailpit (ADR 0012).
        ASPNETCORE_ENVIRONMENT: "Development",
        ASPNETCORE_URLS: apiUrl,
        ConnectionStrings__Default:
          "Host=localhost;Port=5432;Database=vrtx_e2e;Username=vrtx;Password=vrtx",
        Web__BaseUrl: webUrl,
      },
    },
    {
      name: "Web",
      // A production build, as on Railway; the /api rewrite is fixed at build time from API_URL.
      command: "npm run build && npm run start -- --port 3001",
      url: webUrl,
      timeout: 300_000,
      reuseExistingServer: !process.env.CI,
      env: { API_URL: apiUrl },
    },
  ],
});
