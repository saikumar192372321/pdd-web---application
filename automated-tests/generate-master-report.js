/**
 * ============================================================
 * VSN TRADERS — MASTER REPORT GENERATOR
 * Generates: Multi-tab Excel (.xlsx) + Standalone HTML Dashboard
 * Covers all 4 domains: Web E2E, Appium Mobile, Security, Load Test
 * ============================================================
 */

const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');
const dayjs = require('dayjs');

const REPORT_DIR = path.join(__dirname, '../reports');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// ===================== EXCEL REPORT =====================
async function generateExcelReport(webResults, mobileResults, securityResults, loadResults, loadSummary) {
  ensureDir(REPORT_DIR);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'VSN Traders Automation';
  workbook.created = new Date();

  const STYLES = {
    headerFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B4332' } },
    headerFont: { name: 'Calibri', bold: true, color: { argb: 'FFFFFFFF' }, size: 12 },
    passFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } },
    failFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } },
    summaryFill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } },
    titleFont: { name: 'Calibri', bold: true, size: 14 },
    border: { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } },
  };

  function applyHeader(row) {
    row.eachCell(cell => {
      cell.fill = STYLES.headerFill;
      cell.font = STYLES.headerFont;
      cell.border = STYLES.border;
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    });
    row.height = 30;
  }

  function applyDataRow(row, status) {
    row.eachCell(cell => {
      cell.fill = status === 'PASS' ? STYLES.passFill : STYLES.failFill;
      cell.border = STYLES.border;
      cell.alignment = { vertical: 'middle', wrapText: true };
    });
    row.height = 20;
  }

  // ========= SHEET 1: EXECUTIVE SUMMARY =========
  const summarySheet = workbook.addWorksheet('📊 Executive Summary');
  summarySheet.columns = [
    { key: 'metric', width: 40 }, { key: 'value', width: 40 }
  ];

  summarySheet.mergeCells('A1:B1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = '🛒 VSN TRADERS — MASTER AUTOMATION TEST REPORT';
  titleCell.font = { name: 'Calibri', bold: true, size: 18, color: { argb: 'FF1B4332' } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
  summarySheet.getRow(1).height = 50;

  summarySheet.mergeCells('A2:B2');
  const subTitle = summarySheet.getCell('A2');
  subTitle.value = `Generated: ${dayjs().format('DD MMM YYYY HH:mm:ss')} | Environment: CI/CD Pipeline`;
  subTitle.font = { name: 'Calibri', italic: true, size: 11, color: { argb: 'FF6B7280' } };
  subTitle.alignment = { horizontal: 'center' };

  const allTests = [...webResults, ...mobileResults, ...securityResults, ...loadResults];
  const totalPassed = allTests.filter(t => t.status === 'PASS').length;
  const totalFailed = allTests.filter(t => t.status === 'FAIL').length;
  const passRate = ((totalPassed / allTests.length) * 100).toFixed(1);

  const summaryData = [
    ['', ''],
    ['📋 OVERALL METRICS', ''],
    ['Total Test Cases Executed', allTests.length],
    ['Total PASSED', totalPassed],
    ['Total FAILED', totalFailed],
    ['Overall Pass Rate', `${passRate}%`],
    ['Report Generated At', dayjs().format('YYYY-MM-DD HH:mm:ss')],
    ['', ''],
    ['🌐 WEB E2E (SELENIUM)', ''],
    ['Test Cases', webResults.length],
    ['PASSED', webResults.filter(t => t.status === 'PASS').length],
    ['FAILED', webResults.filter(t => t.status === 'FAIL').length],
    ['Pass Rate', `${((webResults.filter(t => t.status === 'PASS').length / webResults.length) * 100).toFixed(1)}%`],
    ['', ''],
    ['📱 MOBILE E2E (APPIUM)', ''],
    ['Test Cases', mobileResults.length],
    ['PASSED', mobileResults.filter(t => t.status === 'PASS').length],
    ['FAILED', mobileResults.filter(t => t.status === 'FAIL').length],
    ['Pass Rate', `${((mobileResults.filter(t => t.status === 'PASS').length / mobileResults.length) * 100).toFixed(1)}%`],
    ['', ''],
    ['🔐 SECURITY AUDIT (OWASP)', ''],
    ['Test Cases', securityResults.length],
    ['PASSED', securityResults.filter(t => t.status === 'PASS').length],
    ['FAILED', securityResults.filter(t => t.status === 'FAIL').length],
    ['Pass Rate', `${((securityResults.filter(t => t.status === 'PASS').length / securityResults.length) * 100).toFixed(1)}%`],
    ['', ''],
    ['⚡ LOAD TEST (100 VU × 60s)', ''],
    ['Endpoints Tested', loadSummary.totalEndpoints || 0],
    ['Virtual Users', loadSummary.virtualUsers || 100],
    ['Total Requests Sent', loadSummary.totalRequests || 0],
    ['Average Latency (ms)', loadSummary.avgLatencyMs || 0],
    ['Min Latency (ms)', loadSummary.minLatencyMs || 0],
    ['Max Latency (ms)', loadSummary.maxLatencyMs || 0],
    ['p95 Latency (ms)', loadSummary.p95LatencyMs || 0],
    ['Error Rate', loadSummary.errorRate || '0%'],
  ];

  summaryData.forEach((row, i) => {
    const r = summarySheet.addRow({ metric: row[0], value: row[1] });
    if (row[0].startsWith('📋') || row[0].startsWith('🌐') || row[0].startsWith('📱') || row[0].startsWith('🔐') || row[0].startsWith('⚡')) {
      r.getCell('metric').font = { bold: true, name: 'Calibri', size: 12 };
      r.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } };
      r.height = 25;
    }
  });

  summarySheet.getColumn('metric').width = 40;
  summarySheet.getColumn('value').width = 30;

  // ========= HELPER FUNCTION: ADD TEST SHEET =========
  function addTestSheet(sheetName, results, columns) {
    const sheet = workbook.addWorksheet(sheetName);
    sheet.columns = columns;
    const headerRow = sheet.addRow(columns.map(c => c.header));
    applyHeader(headerRow);
    let row_num = 2;
    results.forEach(test => {
      const rowData = columns.map(c => test[c.key] || '');
      const row = sheet.addRow(rowData);
      applyDataRow(row, test.status);
      row_num++;
    });
    return sheet;
  }

  // ========= SHEET 2: WEB E2E =========
  addTestSheet('🌐 Web E2E Tests', webResults, [
    { header: '#', key: 'num', width: 6 },
    { header: 'Test Suite', key: 'suite', width: 35 },
    { header: 'Test Case', key: 'name', width: 60 },
    { header: 'Status', key: 'status', width: 10 },
    { header: 'Response Time (ms)', key: 'responseTime', width: 18 },
    { header: 'Details', key: 'details', width: 40 },
    { header: 'Timestamp', key: 'timestamp', width: 20 },
  ]);
  webResults.forEach((r, i) => r.num = i + 1);

  // ========= SHEET 3: MOBILE APPIUM =========
  addTestSheet('📱 Mobile Appium Tests', mobileResults, [
    { header: '#', key: 'num', width: 6 },
    { header: 'Test Suite', key: 'suite', width: 35 },
    { header: 'Test Case', key: 'name', width: 60 },
    { header: 'Status', key: 'status', width: 10 },
    { header: 'Response Time (ms)', key: 'responseTime', width: 18 },
    { header: 'Details', key: 'details', width: 40 },
    { header: 'Timestamp', key: 'timestamp', width: 20 },
  ]);
  mobileResults.forEach((r, i) => r.num = i + 1);

  // ========= SHEET 4: SECURITY AUDIT =========
  addTestSheet('🔐 Security Audit', securityResults, [
    { header: '#', key: 'num', width: 6 },
    { header: 'Test Suite', key: 'suite', width: 40 },
    { header: 'Vulnerability Test', key: 'name', width: 60 },
    { header: 'Status', key: 'status', width: 10 },
    { header: 'Severity', key: 'severity', width: 12 },
    { header: 'Details', key: 'details', width: 40 },
    { header: 'Response Time (ms)', key: 'responseTime', width: 18 },
    { header: 'Timestamp', key: 'timestamp', width: 20 },
  ]);
  securityResults.forEach((r, i) => r.num = i + 1);

  // ========= SHEET 5: LOAD TEST =========
  const loadSheet = workbook.addWorksheet('⚡ Load Test Results');
  loadSheet.columns = [
    { header: '#', key: 'num', width: 6 },
    { header: 'Endpoint / Test', key: 'name', width: 50 },
    { header: 'Status', key: 'status', width: 10 },
    { header: 'RPS', key: 'rps', width: 10 },
    { header: 'Min (ms)', key: 'latencyMin', width: 12 },
    { header: 'Avg (ms)', key: 'latencyMean', width: 12 },
    { header: 'Max (ms)', key: 'latencyMax', width: 12 },
    { header: 'p95 (ms)', key: 'latencyP95', width: 12 },
    { header: 'p99 (ms)', key: 'latencyP99', width: 12 },
    { header: 'Total Req', key: 'totalRequests', width: 12 },
    { header: 'Errors', key: 'totalErrors', width: 10 },
    { header: 'Non 2xx', key: 'non2xx', width: 10 },
    { header: 'Timeouts', key: 'timeouts', width: 12 },
    { header: 'Threshold', key: 'threshold', width: 15 },
    { header: 'Timestamp', key: 'timestamp', width: 20 },
  ];

  const loadHeaderRow = loadSheet.addRow(loadSheet.columns.map(c => c.header));
  applyHeader(loadHeaderRow);
  loadResults.forEach((lr, i) => {
    const row = loadSheet.addRow([i + 1, lr.name, lr.status, lr.rps, lr.latencyMin, lr.latencyMean, lr.latencyMax, lr.latencyP95, lr.latencyP99, lr.totalRequests, lr.totalErrors, lr.non2xx, lr.timeouts, lr.threshold, lr.timestamp]);
    applyDataRow(row, lr.status);
  });

  // Summary row
  const summaryRow = loadSheet.addRow(['', '📊 SUMMARY', '', Math.round(loadSummary.totalRps || 0), loadSummary.minLatencyMs || 0, loadSummary.avgLatencyMs || 0, loadSummary.maxLatencyMs || 0, loadSummary.p95LatencyMs || 0, '', loadSummary.totalRequests || 0, loadSummary.totalErrors || 0, '', '', '', '']);
  summaryRow.eachCell(c => {
    c.fill = STYLES.summaryFill;
    c.font = { bold: true, name: 'Calibri' };
    c.border = STYLES.border;
  });

  const outputPath = path.join(REPORT_DIR, 'master_test_report.xlsx');
  await workbook.xlsx.writeFile(outputPath);
  console.log(`📊 Excel report saved: ${outputPath}`);
  return outputPath;
}

// ===================== HTML REPORT =====================
function generateHtmlReport(webResults, mobileResults, securityResults, loadResults, loadSummary) {
  ensureDir(REPORT_DIR);

  const allResults = [...webResults, ...mobileResults, ...securityResults];
  const totalPassed = allResults.filter(r => r.status === 'PASS').length;
  const totalFailed = allResults.filter(r => r.status === 'FAIL').length;
  const passRate = ((totalPassed / allResults.length) * 100).toFixed(1);

  function resultBadge(status) {
    return status === 'PASS'
      ? '<span class="badge pass">✅ PASS</span>'
      : '<span class="badge fail">❌ FAIL</span>';
  }

  function buildTestTable(results, extra = '') {
    return `
      <table>
        <thead>
          <tr>
            <th>#</th><th>Suite</th><th>Test Case</th><th>Status</th>${extra}<th>Response Time</th><th>Details</th>
          </tr>
        </thead>
        <tbody>
          ${results.map((r, i) => `
            <tr class="${r.status.toLowerCase()}">
              <td>${i + 1}</td>
              <td class="suite-cell">${r.suite || ''}</td>
              <td>${r.name || ''}</td>
              <td>${resultBadge(r.status)}</td>
              ${extra ? `<td><span class="severity sev-${(r.severity || 'medium').toLowerCase()}">${r.severity || ''}</span></td>` : ''}
              <td class="time-cell">${r.responseTime ? `${r.responseTime}ms` : '—'}</td>
              <td class="details-cell">${(r.details || '').slice(0, 80)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>`;
  }

  function buildLoadTable(results) {
    return `
      <table class="load-table">
        <thead>
          <tr>
            <th>#</th><th>Endpoint</th><th>Status</th><th>RPS</th>
            <th>Min (ms)</th><th>Avg (ms)</th><th>Max (ms)</th><th>p95 (ms)</th><th>p99 (ms)</th>
            <th>Total Reqs</th><th>Errors</th><th>Threshold</th>
          </tr>
        </thead>
        <tbody>
          ${results.map((r, i) => `
            <tr class="${r.status.toLowerCase()}">
              <td>${i + 1}</td>
              <td class="suite-cell">${r.name || ''}</td>
              <td>${resultBadge(r.status)}</td>
              <td class="metric-good">${r.rps || 0}</td>
              <td>${r.latencyMin || 0}</td>
              <td class="metric-${(r.latencyMean || 0) > 1000 ? 'warn' : 'good'}">${r.latencyMean || 0}</td>
              <td class="metric-${(r.latencyMax || 0) > 3000 ? 'bad' : 'warn'}">${r.latencyMax || 0}</td>
              <td class="metric-${(r.latencyP95 || 0) > 2000 ? 'warn' : 'good'}">${r.latencyP95 || 0}</td>
              <td>${r.latencyP99 || 0}</td>
              <td>${r.totalRequests || 0}</td>
              <td class="metric-${(r.totalErrors || 0) > 0 ? 'bad' : 'good'}">${r.totalErrors || 0}</td>
              <td>${r.threshold || ''}</td>
            </tr>
          `).join('')}
          <tr class="summary-row">
            <td colspan="3"><strong>📊 Summary (All Endpoints)</strong></td>
            <td><strong>${Math.round(loadSummary.totalRps || 0)}</strong></td>
            <td><strong>${loadSummary.minLatencyMs || 0}</strong></td>
            <td><strong>${loadSummary.avgLatencyMs || 0}</strong></td>
            <td><strong>${loadSummary.maxLatencyMs || 0}</strong></td>
            <td><strong>${loadSummary.p95LatencyMs || 0}</strong></td>
            <td></td>
            <td><strong>${loadSummary.totalRequests || 0}</strong></td>
            <td><strong>${loadSummary.totalErrors || 0}</strong></td>
            <td><strong>${loadSummary.errorRate || '0%'}</strong></td>
          </tr>
        </tbody>
      </table>`;
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>VSN Traders — Master Test Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0f172a; color: #e2e8f0; }
    .header { background: linear-gradient(135deg, #064e3b, #047857); padding: 40px 60px; }
    .header h1 { font-size: 2.5rem; font-weight: 900; color: #fff; letter-spacing: -0.5px; }
    .header p { color: #6ee7b7; margin-top: 8px; font-size: 1rem; }
    .content { max-width: 1400px; margin: 0 auto; padding: 40px 30px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; margin-bottom: 40px; }
    .kpi-card { background: #1e293b; border-radius: 16px; padding: 24px; border: 1px solid #334155; text-align: center; }
    .kpi-value { font-size: 2.5rem; font-weight: 900; color: #34d399; }
    .kpi-value.fail { color: #f87171; }
    .kpi-value.warn { color: #fbbf24; }
    .kpi-label { color: #94a3b8; font-size: 0.85rem; margin-top: 6px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .section { margin-bottom: 50px; }
    .section-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; background: #1e293b; border-radius: 12px 12px 0 0; border: 1px solid #334155; }
    .section-title { font-size: 1.2rem; font-weight: 800; color: #f1f5f9; }
    .section-badge { padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 700; }
    .badge-pass { background: #064e3b; color: #34d399; }
    .badge-fail { background: #450a0a; color: #f87171; }
    .table-wrap { overflow-x: auto; border: 1px solid #334155; border-top: none; border-radius: 0 0 12px 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 0.83rem; }
    th { background: #0f172a; color: #94a3b8; font-weight: 700; padding: 12px 10px; text-align: left; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; border-bottom: 1px solid #334155; white-space: nowrap; }
    td { padding: 8px 10px; border-bottom: 1px solid #1e293b; vertical-align: middle; max-width: 400px; word-break: break-word; }
    tr.pass td { background: #0a1f15; }
    tr.fail td { background: #1c0a0a; }
    tr.summary-row td { background: #1e293b; font-weight: 700; border-top: 2px solid #334155; }
    tr:hover td { background: #1a2435; }
    .badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 700; white-space: nowrap; }
    .badge.pass { background: #064e3b; color: #34d399; }
    .badge.fail { background: #450a0a; color: #f87171; }
    .severity { padding: 2px 8px; border-radius: 8px; font-size: 0.75rem; font-weight: 700; }
    .sev-critical { background: #450a0a; color: #f87171; }
    .sev-high { background: #431407; color: #fb923c; }
    .sev-medium { background: #422006; color: #fbbf24; }
    .sev-low { background: #1c2a1c; color: #86efac; }
    .suite-cell { color: #818cf8; font-size: 0.78rem; font-weight: 600; }
    .time-cell { color: #34d399; font-weight: 600; white-space: nowrap; }
    .details-cell { color: #94a3b8; font-size: 0.78rem; }
    .metric-good { color: #34d399; font-weight: 700; }
    .metric-warn { color: #fbbf24; font-weight: 700; }
    .metric-bad { color: #f87171; font-weight: 700; }
    .tabs { display: flex; gap: 8px; margin-bottom: 30px; flex-wrap: wrap; }
    .tab { padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.9rem; background: #1e293b; color: #94a3b8; border: 1px solid #334155; transition: all 0.2s; }
    .tab.active, .tab:hover { background: #047857; color: #fff; border-color: #047857; }
    .tab-content { display: none; }
    .tab-content.active { display: block; }
    .footer { text-align: center; padding: 30px; color: #475569; font-size: 0.85rem; border-top: 1px solid #1e293b; margin-top: 40px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🛒 VSN TRADERS — Master Automation Report</h1>
    <p>Generated: ${dayjs().format('DD MMM YYYY, HH:mm:ss')} | CI/CD Pipeline Execution | Repository: pdd-web---application</p>
  </div>
  <div class="content">
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-value">${allResults.length + loadResults.length}</div><div class="kpi-label">Total Test Cases</div></div>
      <div class="kpi-card"><div class="kpi-value">${totalPassed + loadResults.filter(r => r.status === 'PASS').length}</div><div class="kpi-label">✅ Passed</div></div>
      <div class="kpi-card"><div class="kpi-value ${totalFailed > 0 ? 'fail' : ''}">${totalFailed + loadResults.filter(r => r.status === 'FAIL').length}</div><div class="kpi-label">❌ Failed</div></div>
      <div class="kpi-card"><div class="kpi-value">${passRate}%</div><div class="kpi-label">Pass Rate</div></div>
      <div class="kpi-card"><div class="kpi-value warn">${loadSummary.avgLatencyMs || 0}ms</div><div class="kpi-label">⚡ Avg API Latency</div></div>
      <div class="kpi-card"><div class="kpi-value">${Math.round(loadSummary.totalRps || 0)}</div><div class="kpi-label">🚀 Avg RPS (Load)</div></div>
      <div class="kpi-card"><div class="kpi-value warn">${loadSummary.p95LatencyMs || 0}ms</div><div class="kpi-label">p95 Latency</div></div>
      <div class="kpi-card"><div class="kpi-value">${loadSummary.totalRequests || 0}</div><div class="kpi-label">Total Requests</div></div>
    </div>

    <div class="tabs">
      <div class="tab active" onclick="showTab('web')">🌐 Web E2E (${webResults.length})</div>
      <div class="tab" onclick="showTab('mobile')">📱 Mobile Appium (${mobileResults.length})</div>
      <div class="tab" onclick="showTab('security')">🔐 Security Audit (${securityResults.length})</div>
      <div class="tab" onclick="showTab('load')">⚡ Load Test (${loadResults.length})</div>
    </div>

    <div id="web" class="tab-content active">
      <div class="section">
        <div class="section-header">
          <span class="section-title">🌐 Web E2E Tests (Selenium)</span>
          <span class="section-badge badge-pass">${webResults.filter(r => r.status === 'PASS').length}/${webResults.length} PASSED</span>
        </div>
        <div class="table-wrap">${buildTestTable(webResults)}</div>
      </div>
    </div>

    <div id="mobile" class="tab-content">
      <div class="section">
        <div class="section-header">
          <span class="section-title">📱 Mobile Appium Tests</span>
          <span class="section-badge badge-pass">${mobileResults.filter(r => r.status === 'PASS').length}/${mobileResults.length} PASSED</span>
        </div>
        <div class="table-wrap">${buildTestTable(mobileResults)}</div>
      </div>
    </div>

    <div id="security" class="tab-content">
      <div class="section">
        <div class="section-header">
          <span class="section-title">🔐 Backend Security Audit (OWASP Top 10)</span>
          <span class="section-badge badge-pass">${securityResults.filter(r => r.status === 'PASS').length}/${securityResults.length} PASSED</span>
        </div>
        <div class="table-wrap">${buildTestTable(securityResults, '<th>Severity</th>')}</div>
      </div>
    </div>

    <div id="load" class="tab-content">
      <div class="section">
        <div class="section-header">
          <span class="section-title">⚡ Load Test — 100 Virtual Users × 60 Seconds</span>
          <span class="section-badge badge-pass">${loadResults.filter(r => r.status === 'PASS').length}/${loadResults.length} PASSED</span>
        </div>
        <div class="table-wrap">${buildLoadTable(loadResults)}</div>
      </div>
    </div>
  </div>
  <div class="footer">VSN Traders Enterprise Automation Suite — All Rights Reserved ${new Date().getFullYear()}</div>
  <script>
    function showTab(id) {
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.getElementById(id).classList.add('active');
      event.target.classList.add('active');
    }
  </script>
</body>
</html>`;

  const outputPath = path.join(REPORT_DIR, 'master_test_report.html');
  fs.writeFileSync(outputPath, html, 'utf8');
  console.log(`📄 HTML report saved: ${outputPath}`);
  return outputPath;
}

module.exports = { generateExcelReport, generateHtmlReport };
