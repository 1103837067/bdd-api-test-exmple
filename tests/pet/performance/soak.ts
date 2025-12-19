import http from 'k6/http';
import { check, sleep } from 'k6';
import { testConfig } from '../../../src/config/test.config';

export const options = {
  stages: [
    { duration: '2m', target: 50 },
    { duration: '1h', target: 50 },    // 持续 1 小时
    { duration: '2m', target: 0 },
  ],
};

const baseURL = testConfig.baseURL + '/api';

export default function () {
  const res = http.get(`${baseURL}/pet/findByStatus?status=available`);
  check(res, { '状态正常': (r) => r.status === 200 });
  sleep(1);
}

