# API Test Framework

基于 Petstore API 的可扩展测试框架，使用 Playwright Test 和 swagger-typescript-api 构建。

## 技术栈

- **语言**: TypeScript
- **测试框架**: Playwright Test
- **API 客户端生成**: swagger-typescript-api
- **HTTP 客户端**: Playwright APIRequestContext
- **测试数据生成**: @faker-js/faker
- **断言库**: Playwright Expect
- **测试报告**: Allure Report + Playwright Trace
- **Schema 验证**: AJV (基于 Swagger 定义)
- **代码规范**: ESLint + Prettier

## 项目结构

```
api-test-framework/
├── src/
│   ├── generated/          # swagger-typescript-api 生成的代码
│   │   └── Api.ts
│   ├── fixtures/           # Playwright Fixtures
│   │   └── api.fixture.ts
│   ├── factories/          # 测试数据工厂
│   │   ├── pet.factory.ts
│   │   ├── store.factory.ts
│   │   └── user.factory.ts
│   ├── utils/             # 工具函数
│   │   ├── schema-validator.ts
│   │   └── helpers.ts
│   └── config/            # 配置文件
│       └── test.config.ts
├── tests/                 # 测试用例
│   ├── pet/
│   │   ├── integration/
│   │   └── e2e/
│   └── store/
│       └── integration/
├── swagger.json          # API 定义
├── playwright.config.ts  # Playwright 配置
└── package.json
```

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 启动 Petstore API

确保 Petstore API 服务运行在 `http://localhost:8080`

```bash
# 使用 Docker 启动
docker run -d -p 8080:8080 swaggerapi/petstore
```

### 3. 生成 API 客户端

```bash
pnpm generate:api
```

### 4. 运行测试

```bash
# 运行所有测试
pnpm test

# 运行特定模块测试
pnpm test:pet
pnpm test:store

# 运行特定类型测试
pnpm test:integration
pnpm test:e2e
```

### 5. 查看测试报告

```bash
# 生成 Allure 报告
pnpm allure:generate

# 查看 Allure 报告
pnpm allure:serve

# 查看 Playwright HTML 报告
pnpm report
```

## 配置

### 环境配置

修改 `src/config/test.config.ts` 来配置测试环境：

```typescript
export const testConfig: TestConfig = {
  baseURL: 'http://localhost:8080',  // API 基础 URL
  auth: {
    apiKey: undefined,      // API Key（可选）
    oauthToken: undefined,  // OAuth Token（可选）
  },
  swagger: {
    url: 'http://localhost:8080/api/swagger.json',  // Swagger JSON URL
  },
  timeout: {
    default: 30000,  // 默认超时时间
    long: 60000,     // 长超时时间
  },
};
```

### Playwright 配置

在 `playwright.config.ts` 中可以调整：
- 并行执行配置
- 重试策略
- 超时时间
- 报告配置

## 测试数据生成

使用 Factory 模式生成测试数据：

```typescript
import { PetFactory } from './src/factories/pet.factory';

// 创建单个宠物
const pet = PetFactory.create();

// 创建特定状态的宠物
const availablePet = PetFactory.createWithStatus('available');

// 批量创建
const pets = PetFactory.createBatch(5);

// 自定义属性
const customPet = PetFactory.create({
  name: 'Custom Pet',
  status: 'sold'
});
```

## Schema 验证

自动验证 API 请求和响应符合 Swagger 定义：

```typescript
import { SchemaValidator } from './src/utils/schema-validator';

const validator = new SchemaValidator();

// 验证请求
validator.validateRequest('/api/pet', 'POST', petData);

// 验证响应
validator.validateResponse('/api/pet', 'POST', 200, responseData);
```

## 编写测试

### 基本测试结构

```typescript
import { test, expect } from '../../../src/fixtures/api.fixture';
import { PetFactory } from '../../../src/factories/pet.factory';
import * as allure from 'allure-js-commons';

test.describe('Pet CRUD', () => {
  test('should create a pet', async ({ pet }) => {
    allure.epic('Pet Management');
    allure.feature('CRUD');
    allure.story('Create Pet');
    allure.tags('pet', 'create', 'positive');

    const newPet = PetFactory.create();
    
    await allure.step('Create pet', async () => {
      const response = await pet.addPet(newPet);
      expect(response.id).toBeDefined();
    });
  });
});
```

### 使用 Allure 增强报告

```typescript
// 添加步骤
await allure.step('Step description', async () => {
  // 测试逻辑
});

// 添加参数
await allure.step('Search', async (stepContext) => {
  await stepContext.parameter('Search Term', 'test');
});

// 添加附件
await allure.attachment('Response', JSON.stringify(data, null, 2), {
  contentType: 'application/json',
});
```

## 代码规范

```bash
# 检查代码规范
pnpm lint

# 自动修复
pnpm lint:fix

# 格式化代码
pnpm format

# 检查格式
pnpm format:check
```

## 新模块测试开发

### 1. 创建测试目录结构

```bash
tests/
└── {module}/
    ├── integration/      # 集成测试
    ├── e2e/             # E2E 测试
    └── performance/     # 性能测试
```

### 2. 创建 Factory

```typescript
// src/factories/{module}.factory.ts
export class ModuleFactory {
  static create(overrides = {}) {
    return {
      ...faker.datatype.json(),
      ...overrides,
    };
  }
}
```

### 3. 编写测试

```typescript
// tests/{module}/integration/crud.spec.ts
import { test, expect } from '../../../src/fixtures/api.fixture';
import { ModuleFactory } from '../../../src/factories/{module}.factory';

test('创建资源', async ({ api }) => {
  const data = ModuleFactory.create();
  const res = await api.{module}.create(data);
  expect(res.status).toBe(200);
});
```

---

## 性能测试

### 环境要求

```bash
# 1. 安装 K6
brew install k6

# 2. 启动 Petstore API
docker run -d -p 8080:8080 swaggerapi/petstore

# 3. 启动 InfluxDB（可选）
docker run -d -p 8086:8086 --name influxdb influxdb:1.8

# 4. 启动 Grafana（可选）
docker run -d -p 3000:3000 --name grafana grafana/grafana
```

### 运行性能测试

```bash
# 运行单个测试
pnpm test:perf "tests/pet/performance/load.ts"

# 运行所有性能测试
pnpm test:perf "tests/pet/performance/*.ts"

# 查看报告
open k6-reports/load-report.html
```

### 性能测试类型

| 测试 | 文件 | 用途 |
|------|------|------|
| 负载测试 | `load.ts` | 验证系统在预期负载下的性能 |
| 压力测试 | `stress.ts` | 找到系统的性能极限 |
| 峰值测试 | `spike.ts` | 验证系统应对突发流量的能力 |
| 浸泡测试 | `soak.ts` | 发现内存泄漏和长期稳定性问题 |

### 编写性能测试

```typescript
// tests/{module}/performance/load.ts
import http from 'k6/http';
import { check, sleep } from 'k6';
import { testConfig } from '../../../src/config/test.config';
import { ModuleFactory } from '../../../src/factories/{module}.factory';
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
const headers = { 'Content-Type': 'application/json' };

export default function () {
  const data = ModuleFactory.create();
  const res = http.post(`${baseURL}/{module}`, JSON.stringify(data), { headers });
  
  check(res, {
    '创建成功': (r) => r.status === 200,
  });
  
  sleep(1);
}

export function handleSummary(data: any) {
  return {
    'k6-reports/{module}-summary.json': JSON.stringify(data, null, 2),
    'k6-reports/{module}-report.html': htmlReport(data, { 
      title: '{Module} 性能测试报告',
      theme: 'zh-cn'
    }),
  };
}
```

### Grafana 可视化

1. 配置 InfluxDB 数据源（InfluxQL，Database: k6）
2. 导入仪表盘 ID: 2587
3. 实时查看性能指标

## 测试覆盖

当前实现的测试：

### Pet 模块 (12 个测试)
- ✅ CRUD 操作 (5个测试)
- ✅ 搜索功能 (5个测试)
- ✅ E2E 流程 (2个测试)

### Store 模块 (7 个测试)
- ✅ 订单操作 (5个测试)
- ✅ 库存管理 (2个测试)

**总计**: 19 个测试用例，覆盖正向、负向和边界值场景

## 故障排查

### API 连接问题

确保 Petstore API 正在运行：
```bash
curl http://localhost:8080/api/pet/1
```

### 生成 API 客户端失败

检查 swagger.json 文件是否存在且有效：
```bash
cat swagger.json | jq .
```

### 测试失败

查看详细日志：
```bash
pnpm test --reporter=list,html
```

查看 Playwright Trace：
- 测试失败后会自动生成 trace 文件
- 使用 `pnpm report` 查看

## 许可证

MIT

## 作者

Generated by API Test Framework Generator

