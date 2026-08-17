/**
 * ============================================================
 * VSN TRADERS — 100-USER BASELINE LOAD TEST
 * 100 concurrent virtual users for 60 seconds
 * Measures: RPS, Min/Avg/Max/p95/p99 response times
 * ============================================================
 */

const autocannon = require('autocannon');
const dayjs = require('dayjs');

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:5000';

let loadResults = [];
let summaryMetrics = {};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function runSingleLoadTest(config) {
  return new Promise((resolve) => {
    const instance = autocannon({
      url: config.url,
      method: config.method || 'GET',
      connections: config.connections || 10,
      duration: config.duration || 10,
      pipelining: 1,
      headers: config.headers || { 'Content-Type': 'application/json' },
      body: config.body ? JSON.stringify(config.body) : undefined,
    }, (err, result) => {
      if (err) {
        resolve({ error: err.message, ...config });
      } else {
        resolve({
          ...config,
          rps: result.requests.average,
          latency: {
            min: result.latency.min,
            max: result.latency.max,
            mean: result.latency.mean,
            p50: result.latency.p50,
            p75: result.latency.p75,
            p90: result.latency.p90,
            p95: result.latency.p95,
            p99: result.latency.p99,
          },
          throughput: result.throughput.average,
          totalRequests: result.requests.total,
          totalErrors: result.errors,
          non2xx: result.non2xxResponses,
          timeouts: result.timeouts,
          statusCodes: result.statusCodeStats,
          duration: config.duration,
        });
      }
    });
  });
}

function recordLoadTest(endpoint, label, result, threshold) {
  const passed = !result.error && result.latency?.mean <= threshold && result.rps > 0;
  loadResults.push({
    suite: 'Load Test — Performance Metrics',
    name: label,
    status: passed ? 'PASS' : 'FAIL',
    rps: result.rps ? Math.round(result.rps) : 0,
    latencyMin: result.latency?.min || 0,
    latencyMean: result.latency?.mean ? Math.round(result.latency.mean) : 0,
    latencyMax: result.latency?.max || 0,
    latencyP95: result.latency?.p95 || 0,
    latencyP99: result.latency?.p99 || 0,
    totalRequests: result.totalRequests || 0,
    totalErrors: result.totalErrors || 0,
    non2xx: result.non2xx || 0,
    timeouts: result.timeouts || 0,
    threshold: `${threshold}ms avg`,
    timestamp: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    details: result.error || `RPS: ${Math.round(result.rps || 0)}, Mean: ${Math.round(result.latency?.mean || 0)}ms`,
  });
}

async function runLoadTests() {
  console.log('⚡ Starting 100-User Baseline Load Test (60s each)...\n');

  const endpoints = [
    {
      url: `${BASE_URL}/api/health`,
      label: 'Health Check — 100 VU × 60s',
      connections: 100, duration: 60, threshold: 500,
    },
    {
      url: `${BASE_URL}/api/products?page=1&limit=10`,
      label: 'Products List API — 100 VU × 60s',
      connections: 100, duration: 60, threshold: 2000,
    },
    {
      url: `${BASE_URL}/api/categories`,
      label: 'Categories API — 100 VU × 60s',
      connections: 100, duration: 60, threshold: 1000,
    },
    {
      url: `${BASE_URL}/api/products?keyword=rice`,
      label: 'Product Search API (keyword=rice) — 100 VU × 60s',
      connections: 100, duration: 60, threshold: 2000,
    },
    {
      url: `${BASE_URL}/api/products?sort=price_asc&page=1&limit=12`,
      label: 'Product Sort+Paginate API — 100 VU × 60s',
      connections: 100, duration: 60, threshold: 2000,
    },
    {
      url: `${BASE_URL}/api/auth/login`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: { email: 'load.test@vsn.com', password: 'WrongPassLoad' },
      label: 'Auth Login API — 100 VU × 60s',
      connections: 100, duration: 60, threshold: 3000,
    },
  ];

  const results = [];
  for (const ep of endpoints) {
    console.log(`  → Running: ${ep.label}...`);
    const result = await runSingleLoadTest(ep);
    recordLoadTest(ep.url, ep.label, result, ep.threshold);
    results.push({ label: ep.label, result });
    await sleep(2000); // Cool down between tests
  }

  // Build summary
  const totalRps = loadResults.reduce((sum, r) => sum + (r.rps || 0), 0);
  const avgLatency = Math.round(loadResults.reduce((sum, r) => sum + (r.latencyMean || 0), 0) / loadResults.length);
  const maxLatency = Math.max(...loadResults.map(r => r.latencyMax || 0));
  const minLatency = Math.min(...loadResults.filter(r => r.latencyMin > 0).map(r => r.latencyMin));
  const p95 = Math.max(...loadResults.map(r => r.latencyP95 || 0));
  const totalRequests = loadResults.reduce((sum, r) => sum + (r.totalRequests || 0), 0);
  const totalErrors = loadResults.reduce((sum, r) => sum + (r.totalErrors || 0), 0);

  summaryMetrics = {
    totalEndpoints: endpoints.length,
    virtualUsers: 100,
    testDurationPerEndpoint: '60 seconds',
    totalRps: Math.round(totalRps),
    avgLatencyMs: avgLatency,
    minLatencyMs: minLatency,
    maxLatencyMs: maxLatency,
    p95LatencyMs: p95,
    totalRequests,
    totalErrors,
    errorRate: totalRequests > 0 ? ((totalErrors / totalRequests) * 100).toFixed(2) + '%' : '0%',
  };

  const passed = loadResults.filter(r => r.status === 'PASS').length;
  const failed = loadResults.filter(r => r.status === 'FAIL').length;

  console.log('\n📊 LOAD TEST SUMMARY:');
  console.log(`   Total Endpoints Tested : ${endpoints.length}`);
  console.log(`   Virtual Users          : 100`);
  console.log(`   Duration per Endpoint  : 60 seconds`);
  console.log(`   Total Requests Sent    : ${totalRequests}`);
  console.log(`   Total Errors           : ${totalErrors}`);
  console.log(`   Error Rate             : ${summaryMetrics.errorRate}`);
  console.log(`   Avg Latency            : ${avgLatency}ms`);
  console.log(`   Min Latency            : ${minLatency}ms`);
  console.log(`   Max Latency            : ${maxLatency}ms`);
  console.log(`   p95 Latency            : ${p95}ms`);
  console.log(`   PASSED                 : ${passed}`);
  console.log(`   FAILED                 : ${failed}`);

  return { results: loadResults, summary: summaryMetrics };
}

module.exports = { runLoadTests, getLoadResults: () => loadResults, getSummaryMetrics: () => summaryMetrics };
