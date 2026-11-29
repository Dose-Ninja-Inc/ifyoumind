import { verificationReporters } from './support/local-verification-reporters.mjs';
import { defineConfig, devices } from '@playwright/test';
// Release 0 preview: the isolated browser-only build, served alone. No Firebase or emulator.
export default defineConfig({ testDir: './think-specs', timeout: 45000, expect: { timeout: 7000 }, workers: 3, fullyParallel: true, retries: 0, forbidOnly: !!process.env.CI,
  reporter: verificationReporters([['list']]), outputDir: '../test-results/think',
  use: { baseURL: process.env.THINK_ORIGIN || 'http://127.0.0.1:4317', ...(process.env.QA_BROWSER_CHANNEL ? { channel: process.env.QA_BROWSER_CHANNEL } : {}), trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'narrow', use: { ...devices['Desktop Chrome'], viewport: { width: 320, height: 568 }, hasTouch: true } },
    { name: 'desktop-light', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 }, colorScheme: 'light' } },
    { name: 'narrow-light', use: { ...devices['Desktop Chrome'], viewport: { width: 320, height: 568 }, hasTouch: true, colorScheme: 'light' } },
  ],
  webServer: process.env.THINK_ORIGIN ? undefined : { command: 'node e2e/support/think-server.mjs 4317', cwd: '..', url: 'http://127.0.0.1:4317/think/', reuseExistingServer: !process.env.CI, timeout: 60000 } });
