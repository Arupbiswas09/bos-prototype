import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // WebKit on Windows drops browser contexts under unbounded parallelism: a
  // different test fails "Target page, context or browser has been closed" on
  // every run, which trains everyone to ignore a red suite. Two workers is
  // stable here and still finishes in about twenty seconds. CI is Linux, so it
  // keeps the default.
  workers: process.env.CI ? undefined : 2,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // Mobile is responsive web, not a native app, so a phone viewport is a first
    // class test target rather than an afterthought.
    { name: 'mobile', use: { ...devices['iPhone 14'] } },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
