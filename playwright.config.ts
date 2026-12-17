import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:4173", trace: "off" },
  webServer: [
    { command: "npx vite preview --port 4173 --strictPort", url: "http://localhost:4173", reuseExistingServer: true, timeout: 60_000 },
    // the admin panel needs PHP: a fresh copy of dist/ served by `php -S`
    { command: "bash scripts/e2e-admin-server.sh", url: "http://localhost:4174/admin/", reuseExistingServer: false, timeout: 60_000 },
  ],
  projects: [
    { name: "desktop", testIgnore: /admin\.spec/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", testIgnore: /admin\.spec/, use: { ...devices["Pixel 7"] } },
    { name: "admin", testMatch: /admin\.spec/, fullyParallel: false, use: { ...devices["Desktop Chrome"], baseURL: "http://localhost:4174" } },
  ],
});
