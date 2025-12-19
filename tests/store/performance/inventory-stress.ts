import http from 'k6/http';
import { check, sleep } from 'k6';
import { testConfig } from '../../../src/config/test.config';
import { htmlReport } from '../../../packages/k6-reporter/dist/bundle.js';

/**
 * 库存模块 - 压力测试
 * 测试查询库存的性能极限
 */

// 压力测试配置
export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '2m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
  },
};

const baseURL = testConfig.baseURL + '/api';

export default function () {
  // 查询库存
  const res = http.get(`${baseURL}/store/inventory`);
  
  check(res, {
    '查询成功': (r) => r.status === 200,
    '返回数据': (r) => {
      try {
        const data = JSON.parse(r.body as string);
        return typeof data === 'object';
      } catch {
        return false;
      }
    },
  });
  
  sleep(0.5);
}

export function handleSummary(data: any) {
  return {
    'k6-reports/inventory-stress-summary.json': JSON.stringify(data, null, 2),
    'k6-reports/inventory-stress-report.html': htmlReport(data, { 
      title: 'Store 库存模块 - 压力测试报告',
      theme: 'zh-cn'
    }),
  };
}
