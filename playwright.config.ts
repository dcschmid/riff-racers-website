import { defineConfig, devices } from '@playwright/test';

// Browser lanes: Firefox (the default, `pnpm run test:e2e`) and the matrix `pnpm run test:e2e:matrix`, which adds Chromium
// and WebKit. Serves a production build that includes the internal style guide,
// built into dist-e2e so the real dist/ is never touched.
const PORT = 4322;
const ANALYTICS_PORT = 4323;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    ...devices['Desktop Firefox'],
  },
  projects: [
    { name: 'firefox', testIgnore: /analytics\.spec/, use: { ...devices['Desktop Firefox'] } },
    { name: 'chromium', testIgnore: /analytics\.spec/, use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', testIgnore: /analytics\.spec/, use: { ...devices['Desktop Safari'] } },
    {
      // A second build with a fake Fathom site ID, to test the consent flow (all Fathom requests are stubbed).
      name: 'analytics',
      testMatch: /analytics\.spec/,
      use: { ...devices['Desktop Firefox'], baseURL: `http://127.0.0.1:${ANALYTICS_PORT}` },
    },
    {
      name: 'analytics-chromium',
      testMatch: /analytics\.spec/,
      use: { ...devices['Desktop Chrome'], baseURL: `http://127.0.0.1:${ANALYTICS_PORT}` },
    },
    {
      name: 'analytics-webkit',
      testMatch: /analytics\.spec/,
      use: { ...devices['Desktop Safari'], baseURL: `http://127.0.0.1:${ANALYTICS_PORT}` },
    },
  ],
  webServer: {
    // `exec` so Playwright's shutdown signal reaches the server itself, not a shell.
    command: [
      'ASTRO_OUT_DIR=dist-e2e PUBLIC_STYLEGUIDE=true PUBLIC_FATHOM_SITE_ID= pnpm run build',
      'ASTRO_OUT_DIR=dist-analytics PUBLIC_FATHOM_SITE_ID=TESTSITE pnpm run build',
      `exec node tests/e2e/serve.mjs dist-e2e:${PORT} dist-analytics:${ANALYTICS_PORT}`,
    ].join(' && '),
    url: `http://127.0.0.1:${PORT}/styleguide/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
