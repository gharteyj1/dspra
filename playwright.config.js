// Playwright config. Locally and in CI the site is served from ./site on port 4173.
// Set BASE_URL to run the same tests against staging or production (see `npm run test:live`).
const { defineConfig, devices } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const local = !process.env.BASE_URL;

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: BASE_URL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } }
  ],
  webServer: local ? { command: 'python3 -m http.server 4173 --directory site', url: 'http://localhost:4173', reuseExistingServer: true } : undefined
});
