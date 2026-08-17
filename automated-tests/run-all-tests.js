/**
 * ============================================================
 * VSN TRADERS — MASTER TEST RUNNER
 * Orchestrates all 4 test domains and generates reports
 * ============================================================
 */

const path = require('path');
const { runAllWebTests } = require('./selenium-web-e2e.test');
const { runAllMobileTests } = require('./appium-mobile-e2e.test');
const { runAllSecurityTests } = require('./backend-security-audit.test');
const { runLoadTests } = require('./load-test');
const { generateExcelReport, generateHtmlReport } = require('./generate-master-report');

async function main() {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║    VSN TRADERS — ENTERPRISE AUTOMATION TEST SUITE   ║');
  console.log('║   Selenium E2E | Appium Mobile | Security | Load    ║');
  console.log('╚══════════════════════════════════════════════════════╝');
  console.log('');

  const startTime = Date.now();

  let webResults = [];
  let mobileResults = [];
  let securityResults = [];
  let loadResults = [];
  let loadSummary = {};

  // 1. Web E2E
  try {
    webResults = await runAllWebTests();
  } catch (e) {
    console.error('❌ Web E2E tests failed:', e.message);
    webResults = [{ suite: 'Web E2E', name: 'Suite Execution Failed', status: 'FAIL', details: e.message, responseTime: 0 }];
  }

  // 2. Mobile Appium
  try {
    mobileResults = await runAllMobileTests();
  } catch (e) {
    console.error('❌ Mobile Appium tests failed:', e.message);
    mobileResults = [{ suite: 'Mobile Appium', name: 'Suite Execution Failed', status: 'FAIL', details: e.message, responseTime: 0 }];
  }

  // 3. Security Audit
  try {
    securityResults = await runAllSecurityTests();
  } catch (e) {
    console.error('❌ Security tests failed:', e.message);
    securityResults = [{ suite: 'Security Audit', name: 'Suite Execution Failed', status: 'FAIL', details: e.message, responseTime: 0 }];
  }

  // 4. Load Test
  try {
    const loadData = await runLoadTests();
    loadResults = loadData.results;
    loadSummary = loadData.summary;
  } catch (e) {
    console.error('❌ Load test failed:', e.message);
    loadResults = [{ suite: 'Load Test', name: 'Suite Execution Failed', status: 'FAIL', details: e.message }];
    loadSummary = { totalRps: 0, avgLatencyMs: 0, minLatencyMs: 0, maxLatencyMs: 0, p95LatencyMs: 0, totalRequests: 0, totalErrors: 0, errorRate: '100%' };
  }

  // 5. Generate Reports
  console.log('\n📝 Generating Master Reports...');
  try {
    await generateExcelReport(webResults, mobileResults, securityResults, loadResults, loadSummary);
  } catch (e) {
    console.error('❌ Excel report generation failed:', e.message);
  }

  try {
    generateHtmlReport(webResults, mobileResults, securityResults, loadResults, loadSummary);
  } catch (e) {
    console.error('❌ HTML report generation failed:', e.message);
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  const all = [...webResults, ...mobileResults, ...securityResults, ...loadResults];
  const passed = all.filter(t => t.status === 'PASS').length;
  const failed = all.filter(t => t.status === 'FAIL').length;

  // GitHub Actions Step Summary
  const summary = `
## 🛒 VSN Traders — Test Execution Summary

| Domain | Tests | Passed | Failed | Pass Rate |
|--------|-------|--------|--------|-----------|
| 🌐 Web E2E (Selenium) | ${webResults.length} | ${webResults.filter(r=>r.status==='PASS').length} | ${webResults.filter(r=>r.status==='FAIL').length} | ${webResults.length > 0 ? ((webResults.filter(r=>r.status==='PASS').length/webResults.length)*100).toFixed(1) : 0}% |
| 📱 Mobile (Appium) | ${mobileResults.length} | ${mobileResults.filter(r=>r.status==='PASS').length} | ${mobileResults.filter(r=>r.status==='FAIL').length} | ${mobileResults.length > 0 ? ((mobileResults.filter(r=>r.status==='PASS').length/mobileResults.length)*100).toFixed(1) : 0}% |
| 🔐 Security Audit | ${securityResults.length} | ${securityResults.filter(r=>r.status==='PASS').length} | ${securityResults.filter(r=>r.status==='FAIL').length} | ${securityResults.length > 0 ? ((securityResults.filter(r=>r.status==='PASS').length/securityResults.length)*100).toFixed(1) : 0}% |
| ⚡ Load Test | ${loadResults.length} | ${loadResults.filter(r=>r.status==='PASS').length} | ${loadResults.filter(r=>r.status==='FAIL').length} | ${loadResults.length > 0 ? ((loadResults.filter(r=>r.status==='PASS').length/loadResults.length)*100).toFixed(1) : 0}% |
| **TOTAL** | **${all.length}** | **${passed}** | **${failed}** | **${all.length > 0 ? ((passed/all.length)*100).toFixed(1) : 0}%** |

## ⚡ API Response Time Metrics (Load Test — 100 VU × 60s)

| Metric | Value |
|--------|-------|
| Virtual Users | 100 |
| Test Duration | 60 seconds per endpoint |
| Total Requests | ${loadSummary.totalRequests || 0} |
| Average RPS | ${Math.round(loadSummary.totalRps || 0)} req/sec |
| Min Response Time | ${loadSummary.minLatencyMs || 0}ms |
| **Avg Response Time** | **${loadSummary.avgLatencyMs || 0}ms** |
| Max Response Time | ${loadSummary.maxLatencyMs || 0}ms |
| p95 Response Time | ${loadSummary.p95LatencyMs || 0}ms |
| Total Errors | ${loadSummary.totalErrors || 0} |
| Error Rate | ${loadSummary.errorRate || '0%'} |

> **Total Execution Time:** ${elapsed}s
`;

  console.log(summary);

  // Write to GITHUB_STEP_SUMMARY if in CI
  if (process.env.GITHUB_STEP_SUMMARY) {
    const fs = require('fs');
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  }

  console.log(`\n⏱️  Total execution time: ${elapsed}s`);
  console.log(`📊 Reports saved to: reports/`);

  // Exit with failure if tests failed
  if (failed > 0) {
    console.log(`\n⚠️  ${failed} test(s) FAILED. See reports for details.`);
    process.exit(1);
  }
  console.log('\n🎉 All tests passed!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
