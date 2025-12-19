import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';
import { testConfig } from '../../../src/config/test.config';
import { OrderFactory } from '../../../src/factories/store.factory';
import { htmlReport } from '../../../packages/k6-reporter/dist/bundle.js';

/**
 * 订单模块 - 负载测试
 * 测试创建订单的性能
 */

// 负载测试配置
export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '2m', target: 30 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

// 自定义指标
const orderCreationRate = new Rate('order_creation_success');
const orderCreationDuration = new Trend('order_creation_duration');

const baseURL = testConfig.baseURL + '/api';
const headers = { 'Content-Type': 'application/json' };

export default function () {
  // 创建订单
  const orderData = OrderFactory.create();
  const createStart = Date.now();
  const createRes = http.post(`${baseURL}/store/order`, JSON.stringify(orderData), { headers });
  orderCreationDuration.add(Date.now() - createStart);
  
  const success = check(createRes, {
    '创建成功': (r) => r.status === 200,
    '返回订单ID': (r) => {
      try {
        return JSON.parse(r.body as string).id !== undefined;
      } catch {
        return false;
      }
    },
  });
  
  orderCreationRate.add(success);
  
  // 清理：删除订单
  if (success) {
    const orderId = JSON.parse(createRes.body as string).id;
    http.del(`${baseURL}/store/order/${orderId}`, null, { headers });
  }
  
  sleep(1);
}

export function handleSummary(data: any) {
  return {
    'k6-reports/order-load-summary.json': JSON.stringify(data, null, 2),
    'k6-reports/order-load-report.html': htmlReport(data, { 
      title: 'Store 订单模块 - 负载测试报告',
      theme: 'zh-cn'
    }),
  };
}
