import { defineConfig } from '@playwright/test';
import { testConfig } from './src/config/test.config';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // 顺序执行
  forbidOnly: false,
  retries: 0, // 不重试
  workers: 1, // 单线程顺序执行
  reporter: [
    ['list'],
    [
      'allure-playwright',
      {
        outputFolder: 'allure-results',
        detail: true,
        suiteTitle: true,
        categories: [
          {
            name: 'Integration Tests',
            matchedStatuses: ['passed', 'failed'],
          },
          {
            name: 'E2E Tests',
            matchedStatuses: ['passed', 'failed'],
          },
        ],
      },
    ],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: testConfig.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    extraHTTPHeaders: {
      'Accept': 'application/json',
    },
  },
  projects: [
    {
      name: 'api-tests',
      testMatch: /.*\.spec\.ts/,
    },
  ],
  timeout: testConfig.timeout.default,
  expect: {
    timeout: 10000,
  },
});

