import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { getReadyUrl, workspaceRoot } from '@nx/devkit';

const isCI = !!process.env['CI'];
// For CI, you may want to set BASE_URL to the deployed application.
// getReadyUrl moves the address to the port the dev server task reported.
const baseURL = process.env['BASE_URL'] || getReadyUrl('http://localhost:4200');
// The Nx preset runs CI on 1 worker. Tests are independent (mocks are per
// page), so use half the CPUs; E2E_WORKERS overrides it (number or "50%").
const e2eWorkers = process.env['E2E_WORKERS'];
const workers =
  e2eWorkers && /^\d+$/.test(e2eWorkers)
    ? Number(e2eWorkers)
    : (e2eWorkers ?? '50%');

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import 'dotenv/config';

/**
 * See https://playwright.dev/docs/test-configuration.
 *
 * Generated as a .mts file so Node forces ESM regardless of workspace
 * `type`. Playwright routes `.mts` through its ESM loader (dynamic import,
 * bypassing the pirates CJS-compile path), and Nx's native TS strip loads
 * `.mts` directly. Playwright's configLoader auto-discovers
 * `playwright.config.mts` via its extension list
 * (.ts/.js/.mts/.mjs/.cts/.cjs).
 */
export default defineConfig({
  ...nxE2EPreset(import.meta.dirname, { testDir: './src' }),
  workers,
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    /* The production build registers the Angular service worker; requests it
       makes skip page.route(), so the API mocks would not apply. */
    serviceWorkers: 'block',
  },
  webServer: {
    command: isCI ? 'npx nx run web:serve-static' : 'npx nx run web:serve',
    url: getReadyUrl('http://localhost:4200'),
    reuseExistingServer: true,
    cwd: workspaceRoot,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      // Tests tagged @mobile need the mobile layout.
      grepInvert: /@mobile/,
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 5'] },
      // Tests tagged @desktop need the desktop layout.
      grepInvert: /@desktop/,
    },
  ],
});
