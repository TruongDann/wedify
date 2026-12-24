import { defineConfig, devices } from "@playwright/test";
import { API_URL, WEB_URL } from "./e2e/env.mjs";

/** Test tự động: chức năng (functional), responsive + a11y (ui), so ảnh (visual). Hướng dẫn: e2e/README.md */
export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 6,
  timeout: 45_000,
  expect: { timeout: 10_000, toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" } },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: WEB_URL,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    screenshot: "only-on-failure",
    // Ghi trace mọi test làm cả bộ chậm gấp đôi; cần thì chạy thêm --trace=on
    trace: "on-first-retry",
    reducedMotion: "reduce",
  },
  projects: [
    { name: "desktop", testMatch: /functional\/.*\.spec\.ts/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", testMatch: /functional\/(public-card|navigation|editor)\.spec\.ts/, use: { ...devices["Pixel 7"] } },
    { name: "responsive", testMatch: /ui\/(responsive|a11y)\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
    { name: "visual", testMatch: /ui\/visual\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: [
    { command: "node e2e/servers/api.mjs", url: `${API_URL}/plans`, reuseExistingServer: !process.env.CI, timeout: 180_000 },
    { command: "node e2e/servers/web.mjs", url: WEB_URL, reuseExistingServer: !process.env.CI, timeout: 600_000 },
  ],
});
