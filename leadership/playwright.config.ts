import { defineConfig } from '@playwright/test';

const deployedURL = process.env.SIGNAL_FLOOR_TEST_URL;
const baseURL = deployedURL || 'http://127.0.0.1:5194';
const browsers = ['chromium', 'firefox', 'webkit'] as const;

export default defineConfig({
  testDir: './test',
  testMatch: '**/*.spec.ts',
  outputDir: '../output/playwright/leadership-tests',
  timeout: 90_000,
  // A hosted runner crosses for three seconds, then sees the board on a subsequent network poll.
  expect: { timeout: deployedURL ? 10_000 : 5_000 },
  workers: 1,
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: browsers.map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
  webServer: deployedURL ? undefined : {
    command: 'node server/index.mjs',
    cwd: import.meta.dirname,
    env: { HOST: '127.0.0.1', PORT: '5194' },
    url: baseURL,
    timeout: 15_000,
  },
});
