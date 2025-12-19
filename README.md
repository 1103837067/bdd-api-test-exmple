# API Test Framework

基于 Playwright + BDD + K6 的 API 测试框架

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动 API
docker run -d -p 8080:8080 swaggerapi/petstore

# 生成 API 客户端
pnpm generate:api

# 运行测试
pnpm test
```

## 测试类型

### BDD 功能测试

```bash
pnpm test              # 运行所有测试
pnpm test:ui           # UI 模式
pnpm test:bdd:watch    # Watch 模式
```

### K6 性能测试

```bash
# 安装 K6
brew install k6

# 运行性能测试
pnpm test:perf "tests/performance/pet/load.ts"
pnpm test:perf "tests/performance/store/*.ts"

# 查看报告
open k6-reports/order-load-report.html
```

## 目录结构

```
tests/
├── features/          # Gherkin 特性文件
├── steps/             # BDD 步骤定义
├── fixtures/          # Test fixtures
└── performance/       # K6 性能测试
    ├── pet/
    └── store/
```

## 新增模块

### 1. BDD 功能测试

```gherkin
# tests/features/{module}/crud.feature
功能: 模块名称

场景: 创建资源
  当 我创建一个新资源
  那么 应该返回 200 状态码
```

```typescript
// tests/steps/{module}.steps.ts
import { Given, When, Then } from '../fixtures';

When('我创建一个新资源', async ({ api, store }) => {
  store.response = await api.{module}.create(data);
});
```

### 2. K6 性能测试

```typescript
// tests/performance/{module}/load.ts
import http from 'k6/http';
import { testConfig } from '../../../src/config/test.config';
import { htmlReport } from '../../../packages/k6-reporter/dist/bundle.js';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '2m', target: 50 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

const baseURL = testConfig.baseURL + '/api';

export default function () {
  http.get(`${baseURL}/{endpoint}`);
  sleep(1);
}

export function handleSummary(data: any) {
  return {
    'k6-reports/{module}-summary.json': JSON.stringify(data, null, 2),
    'k6-reports/{module}-report.html': htmlReport(data, { 
      title: '性能测试报告',
      theme: 'zh-cn'
    }),
  };
}
```

## 报告

```bash
# Allure 报告
pnpm allure:generate
pnpm allure:serve

# Playwright 报告
pnpm report

# K6 报告
open k6-reports/*.html
```
