import { defineConfig, devices } from "@playwright/test";

// Tests use the local app, or a deployed site when the URL is provided.
const deployedBaseURL = process.env.PLAYWRIGHT_BASE_URL?.trim();
const localBaseURL = "http://localhost:5173";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: deployedBaseURL || localBaseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        // WhereIsIt is designed for phones, so test at phone size.
        ...devices["Pixel 7"],
      },
    },
  ],
  // Start the local app only when no deployed site is tested.
  webServer: deployedBaseURL
    ? undefined
    : {
        command: "npm run dev",
        url: localBaseURL,
        reuseExistingServer: true,
      },
});
