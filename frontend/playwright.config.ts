import type { PlaywrightTestConfig } from '@playwright/test';

const config: PlaywrightTestConfig = {
  testDir: './tests',
  use: {
    headless: true,
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:5173',
  },
  webServer: {
    command: 'npm run dev -- --host',
    port: 5173,
    timeout: 120000,
    reuseExistingServer: !process.env.CI,
  },
};

export default config;
