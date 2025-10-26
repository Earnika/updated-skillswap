/**
 * k6 Load Testing Script for SkillSwap API
 * 
 * Install k6: https://k6.io/docs/getting-started/installation
 * Run: k6 run tests/load/api-load-test.js
 */

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const sessionDuration = new Trend('session_duration');

// Test configuration
export const options = {
  stages: [
    { duration: '1m', target: 50 },   // Warm up
    { duration: '3m', target: 100 },  // Normal load
    { duration: '2m', target: 200 },  // Peak load
    { duration: '3m', target: 100 },  // Scale down
    { duration: '1m', target: 0 },    // Cool down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'], // 95% < 500ms, 99% < 1s
    http_req_failed: ['rate<0.01'],                  // Error rate < 1%
    errors: ['rate<0.1'],                            // Custom error rate < 10%
  },
};

const BASE_URL = __ENV.API_URL || 'http://localhost:5000';
const API_PREFIX = '/api/v1';

// Test data
const testUser = {
  email: `test${Date.now()}@example.com`,
  password: 'Test123!@#',
  name: 'Test User',
};

let authToken = '';

export function setup() {
  // Register test user
  const registerRes = http.post(
    `${BASE_URL}${API_PREFIX}/auth/register`,
    JSON.stringify(testUser),
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );

  if (registerRes.status === 201) {
    const body = JSON.parse(registerRes.body);
    return { token: body.token };
  }

  return { token: '' };
}

export default function (data) {
  authToken = data.token;

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${authToken}`,
  };

  // Test 1: Authentication endpoints
  group('Authentication', () => {
    const loginRes = http.post(
      `${BASE_URL}${API_PREFIX}/auth/login`,
      JSON.stringify({
        email: testUser.email,
        password: testUser.password,
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );

    check(loginRes, {
      'login status is 200': (r) => r.status === 200,
      'login response time < 300ms': (r) => r.timings.duration < 300,
      'login returns token': (r) => JSON.parse(r.body).token !== undefined,
    }) || errorRate.add(1);

    sleep(1);
  });

  // Test 2: User profile endpoints
  group('User Profile', () => {
    const profileRes = http.get(`${BASE_URL}${API_PREFIX}/users/profile`, {
      headers,
    });

    check(profileRes, {
      'profile status is 200': (r) => r.status === 200,
      'profile response time < 100ms': (r) => r.timings.duration < 100,
    }) || errorRate.add(1);

    sleep(1);
  });

  // Test 3: Sessions endpoints
  group('Sessions', () => {
    // Get sessions
    const getSessionsRes = http.get(
      `${BASE_URL}${API_PREFIX}/sessions?page=1&limit=20`,
      { headers }
    );

    check(getSessionsRes, {
      'get sessions status is 200': (r) => r.status === 200,
      'get sessions response time < 500ms': (r) => r.timings.duration < 500,
      'get sessions has pagination': (r) =>
        JSON.parse(r.body).pagination !== undefined,
    }) || errorRate.add(1);

    sessionDuration.add(getSessionsRes.timings.duration);

    sleep(1);

    // Create session
    const createSessionRes = http.post(
      `${BASE_URL}${API_PREFIX}/sessions`,
      JSON.stringify({
        skill: 'JavaScript',
        duration: 60,
        startTime: new Date(Date.now() + 86400000).toISOString(),
      }),
      { headers }
    );

    check(createSessionRes, {
      'create session status is 201': (r) => r.status === 201,
      'create session response time < 300ms': (r) => r.timings.duration < 300,
    }) || errorRate.add(1);

    sleep(1);
  });

  // Test 4: Matches endpoints
  group('Matches', () => {
    const matchesRes = http.get(`${BASE_URL}${API_PREFIX}/matches`, {
      headers,
    });

    check(matchesRes, {
      'get matches status is 200': (r) => r.status === 200,
      'get matches response time < 500ms': (r) => r.timings.duration < 500,
    }) || errorRate.add(1);

    sleep(1);
  });

  // Test 5: Skills endpoints
  group('Skills', () => {
    const skillsRes = http.get(`${BASE_URL}${API_PREFIX}/skills`, { headers });

    check(skillsRes, {
      'get skills status is 200': (r) => r.status === 200,
      'get skills response time < 200ms': (r) => r.timings.duration < 200,
    }) || errorRate.add(1);

    sleep(1);
  });

  // Test 6: Gamification endpoints
  group('Gamification', () => {
    const achievementsRes = http.get(
      `${BASE_URL}${API_PREFIX}/achievements`,
      { headers }
    );

    check(achievementsRes, {
      'get achievements status is 200': (r) => r.status === 200,
      'get achievements response time < 300ms': (r) =>
        r.timings.duration < 300,
    }) || errorRate.add(1);

    sleep(1);

    const leaderboardRes = http.get(
      `${BASE_URL}${API_PREFIX}/gamification/leaderboard`,
      { headers }
    );

    check(leaderboardRes, {
      'get leaderboard status is 200': (r) => r.status === 200,
      'get leaderboard response time < 500ms': (r) =>
        r.timings.duration < 500,
    }) || errorRate.add(1);

    sleep(1);
  });

  // Random sleep between 1-3 seconds to simulate real user behavior
  sleep(Math.random() * 2 + 1);
}

export function teardown(data) {
  // Cleanup: Delete test user if needed
  console.log('Load test completed');
}

export function handleSummary(data) {
  return {
    'summary.json': JSON.stringify(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  const indent = options.indent || '';
  const enableColors = options.enableColors || false;

  let summary = '\n';
  summary += `${indent}✓ checks.........................: ${data.metrics.checks.values.passes}/${data.metrics.checks.values.passes + data.metrics.checks.values.fails}\n`;
  summary += `${indent}  data_received..................: ${formatBytes(data.metrics.data_received.values.count)}\n`;
  summary += `${indent}  data_sent......................: ${formatBytes(data.metrics.data_sent.values.count)}\n`;
  summary += `${indent}  http_req_duration..............: avg=${data.metrics.http_req_duration.values.avg.toFixed(2)}ms min=${data.metrics.http_req_duration.values.min.toFixed(2)}ms med=${data.metrics.http_req_duration.values.med.toFixed(2)}ms max=${data.metrics.http_req_duration.values.max.toFixed(2)}ms p(95)=${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms\n`;
  summary += `${indent}  http_req_failed................: ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%\n`;
  summary += `${indent}  http_reqs......................: ${data.metrics.http_reqs.values.count}\n`;
  summary += `${indent}  iterations.....................: ${data.metrics.iterations.values.count}\n`;
  summary += `${indent}  vus............................: ${data.metrics.vus.values.value}\n`;

  return summary;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
