import http from 'k6/http';
import { check } from 'k6';
import { testConfig } from '../../../src/config/test.config';

export const options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '30s', target: 200 },  // 突发峰值
    { duration: '1m', target: 10 },
    { duration: '10s', target: 0 },
  ],
};

const baseURL = testConfig.baseURL + '/api';

export default function () {
  const res = http.get(`${baseURL}/store/inventory`);
  check(res, { '响应成功': (r) => r.status === 200 });
}

