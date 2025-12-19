import { test as base } from '@playwright/test';
import { Api } from '../generated/Api';
import { testConfig } from '../config/test.config';

type ApiFixtures = {
  api: Api<unknown>;
};

export const test = base.extend<ApiFixtures>({
  // 完整的 API 客户端（直接使用 swagger 生成的 axios 版本）
  api: async ({}, use) => {
    const api = new Api<unknown>({
      baseURL: testConfig.baseURL + '/api',
      headers: {
        ...(testConfig.auth.apiKey && { api_key: testConfig.auth.apiKey }),
        ...(testConfig.auth.oauthToken && {
          Authorization: `Bearer ${testConfig.auth.oauthToken}`,
        }),
      },
    });
    await use(api);
  },
});

export { expect } from '@playwright/test';

