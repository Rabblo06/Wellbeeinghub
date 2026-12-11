/**
 * Browser tests. Build first, then run:  npm run build && npm run test:e2e
 * Email is always simulated here, whatever .env.local says.
 */
import { defineConfig, devices } from "@playwright/test";

const env = { EMAIL_MODE: "simulate", APP_URL: "http://localhost:3201" };

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  workers: 4,
  reporter: [["list"], ["json", { outputFile: "test-results/results.json" }]],
  use: { baseURL: "http://localhost:3201", contextOptions: { reducedMotion: "reduce" }, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: [
    {
      command: "npx next start -p 3201",
      url: "http://localhost:3201",
      env: { ...env, RATE_LIMIT_MAX: "1000" },
      reuseExistingServer: false,
    },
    {
      // A second copy where email always fails, with a very low rate limit.
      command: "npx next start -p 3202",
      url: "http://localhost:3202",
      env: { ...env, EMAIL_SIMULATE_FAILURE: "true", RATE_LIMIT_MAX: "3" },
      reuseExistingServer: false,
    },
  ],
});
