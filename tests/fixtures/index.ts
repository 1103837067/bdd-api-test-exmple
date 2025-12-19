import { test as base, createBdd } from 'playwright-bdd';
import { Api } from '../../src/generated/Api';

type StoreData = {
  [key: string]: any;
};

type ApiFixtures = {
  api: Api<unknown>;
  store: StoreData;
};

export const test = base.extend<ApiFixtures>({
  api: async ({}, use) => {
    // 延迟导入 testConfig，避免配置加载时执行
    const { testConfig } = await import('../../src/config/test.config');
    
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
  
  // 添加 store fixture 用于步骤间传递上下文
  store: async ({}, use) => {
    const store: StoreData = {};
    await use(store);
  },
});

export const { Given, When, Then, BeforeScenario, AfterScenario } = createBdd(test);
export { expect } from '@playwright/test';
