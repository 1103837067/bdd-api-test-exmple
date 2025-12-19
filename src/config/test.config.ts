export interface TestConfig {
  baseURL: string;
  auth: {
    apiKey?: string;
    oauthToken?: string;
  };
  swagger: {
    url: string;
  };
  timeout: {
    default: number;
    long: number;
  };
}

export const testConfig: TestConfig = {
  baseURL: 'http://localhost:8080',  // 注意：这里不包含 /api
  auth: {
    apiKey: undefined, // 可选：如需认证，在此配置 api_key
    oauthToken: undefined, // 可选：如需认证，在此配置 OAuth token
  },
  swagger: {
    url: 'http://localhost:8080/api/swagger.json',
  },
  timeout: {
    default: 30000,
    long: 60000,
  },
};

export function getAuthConfig() {
  return testConfig.auth;
}

export function getBaseURL() {
  return testConfig.baseURL;
}

