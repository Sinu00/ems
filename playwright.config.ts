// End-to-end tests: real browser -> real React app -> real API -> the ems_test database.
//   npm run test:e2e      run the E2E suite
//   npm run screenshots   capture every screen into docs/screenshots/
//
// Playwright starts its own API (port 4001) and web app (port 5174), so it never touches
// the dev servers or the dev database. It uses the Google Chrome installed on the machine.
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { defineConfig } from '@playwright/test';

const API_PORT = 4001;
const WEB_PORT = 5174;
const testEnv = dotenv.parse(fs.readFileSync(path.join(__dirname, 'server', '.env.test')));

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: false,
  workers: 1, // tests share one database
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    channel: 'chrome',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'e2e', testMatch: /.*\.spec\.ts/, testIgnore: /screenshots\.spec\.ts/ },
    { name: 'screenshots', testMatch: /screenshots\.spec\.ts/ },
  ],
  webServer: [
    {
      command: 'npx tsx src/server.ts',
      cwd: path.join(__dirname, 'server'),
      url: `http://localhost:${API_PORT}/api/health`,
      env: { ...testEnv, PORT: String(API_PORT), CLIENT_URL: `http://localhost:${WEB_PORT}` },
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      cwd: path.join(__dirname, 'client'),
      url: `http://localhost:${WEB_PORT}`,
      env: { VITE_API_URL: `http://localhost:${API_PORT}/api` },
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
