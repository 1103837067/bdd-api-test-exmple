import http from 'k6/http';
import { check, sleep } from 'k6';
import { testConfig } from '../../../src/config/test.config';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/latest/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.1.0/index.js';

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
  const res = http.get(`${baseURL}/pet/findByStatus?status=available`);
  check(res, { '状态正常': (r) => r.status === 200 });
  sleep(0.5);
}

