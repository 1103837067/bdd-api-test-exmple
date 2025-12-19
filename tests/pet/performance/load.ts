import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { testConfig } from '../../../src/config/test.config';
import { PetFactory } from '../../../src/factories/pet.factory';
import { htmlReport } from '../../../packages/k6-reporter/dist/bundle.js';

// 负载测试配置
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

// 自定义指标
const petCreationRate = new Rate('pet_creation_success');

const baseURL = testConfig.baseURL + '/api';
const headers = { 'Content-Type': 'application/json' };

export default function () {
  const newPet = PetFactory.create();
  const res = http.post(`${baseURL}/pet`, JSON.stringify(newPet), { headers });
  
  const success = check(res, {
    '创建成功': (r) => r.status === 200,
  });
  petCreationRate.add(success);

  if (success) {
    const petId = JSON.parse(res.body as string).id;
    http.del(`${baseURL}/pet/${petId}`, null, { headers });
  }

  sleep(1);
}

export function handleSummary(data: any) {
  return {
    'k6-reports/load-summary.json': JSON.stringify(data, null, 2),
    'k6-reports/load-report.html': htmlReport(data, { 
      title: 'Petstore API 负载测试报告',
      theme: 'zh-cn'  // 使用中文主题
    }),
  };
}

