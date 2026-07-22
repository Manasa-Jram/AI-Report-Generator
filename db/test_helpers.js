// Validate the new helper functions from index.html work correctly
// by extracting and testing them in Node.js directly.

// ── substituteAndNormalize (new version) ──
function substituteAndNormalize(sql, params) {
  if (params.startDate) sql = sql.replace(/:start_date/g, `'${params.startDate}'`);
  if (params.endDate)   sql = sql.replace(/:end_date/g,   `'${params.endDate}'`);
  if (params.successVal) sql = sql
    .replace(/:success_status/g,   `'${params.successVal}'`)
    .replace(/:completed_status/g, `'${params.successVal}'`)
    .replace(/:paid_status/g,      `'${params.successVal}'`);
  if (params.failedVal) sql = sql
    .replace(/:failed_status/g,    `'${params.failedVal}'`)
    .replace(/:rejected_status/g,  `'${params.failedVal}'`)
    .replace(/:cancelled_status/g, `'${params.failedVal}'`);
  if (params.pendingVal) sql = sql.replace(/:pending_status/g, `'${params.pendingVal}'`);
  sql = sql.replace(/:limit_rows/g, '10');

  // Remove entire AND/WHERE condition for any unresolved (:param IS NULL OR col = :param) pattern
  sql = sql.replace(/AND\s*\(\s*:\w+\s+IS\s+NULL[^)]*\)\s*/gi, ' ');
  sql = sql.replace(/WHERE\s*\(\s*:\w+\s+IS\s+NULL[^)]*\)\s*(AND\s+)?/gi, 'WHERE ');
  // Drop any remaining bare :param references
  sql = sql.replace(/:\w+/g, 'NULL');

  sql = sql
    .replace(/;\s*$/, '')
    .replace(/DECIMAL\(\d+,\s*\d+\)/gi, 'REAL')
    .replace(/DATE\(\s*([^)]+)\s*\)/gi, '$1')
    .replace(/date\(\s*([^)]+)\s*\)/gi, '$1')
    .replace(/CAST\(\s*(\w+(?:\.\w+)?)\s+AS\s+REAL\s*\)/gi, '$1')
    .replace(/\bFROM\s+TRANSACTION\b/gi, 'FROM "TRANSACTION"')
    .replace(/\bJOIN\s+TRANSACTION\b/gi,  'JOIN "TRANSACTION"');

  sql = sql
    .replace(/WHERE\s+AND\b/gi, 'WHERE')
    .replace(/WHERE\s+ORDER\b/gi, 'ORDER')
    .replace(/WHERE\s+GROUP\b/gi, 'GROUP')
    .replace(/WHERE\s+LIMIT\b/gi, 'LIMIT')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return /^\s*SELECT/i.test(sql) ? sql : null;
}

// ── buildLocalReport ──
function buildLocalReport(a2out, queryResults) {
  const title  = a2out?.report?.name || 'Live Report';
  const domain = a2out?.report?.domain || '';
  const rtype  = a2out?.report?.type  || '';
  const kpis = [], charts = [], tables = [];

  for (const [qName, result] of Object.entries(queryResults)) {
    if (!result?.rows?.length) continue;
    const rows  = result.rows;
    const cols  = Object.keys(rows[0]);
    const isKpi   = rows.length === 1 && cols.length <= 6;
    const isChart = rows.length > 1 && cols.length <= 3;

    if (isKpi) {
      for (const col of cols) {
        const val = rows[0][col];
        if (val === null || val === undefined) continue;
        kpis.push({ name: col.replace(/_/g,' ').replace(/\b\w/g, c => c.toUpperCase()), value: val });
      }
    } else if (isChart && !qName.toLowerCase().includes('table')) {
      charts.push({ name: qName.replace(/_/g,' '), data: rows });
    } else {
      tables.push({ name: qName.replace(/_/g,' '), rows, columns: cols });
    }
  }
  return { report_name: title, domain, report_type: rtype, kpis, charts, tables };
}

// ── Tests ──
let pass = 0, fail = 0;
function assert(name, cond) {
  if (cond) { console.log('  ✔', name); pass++; }
  else      { console.error('  ✗', name); fail++; }
}

// Test 1: billing_status_overview SQL — (:provider_id IS NULL OR a.DoctorID = :provider_id) should be removed
{
  const sql = `SELECT b.PaymentStatus AS billing_status, COUNT(b.BillID) AS bill_count
FROM BILL b
INNER JOIN APPOINTMENT a ON a.AppointmentID = b.AppointmentID
WHERE a.AppointmentDate >= :start_date
  AND a.AppointmentDate < :end_date
  AND (:provider_id IS NULL OR a.DoctorID = :provider_id)
  AND (:billing_status IS NULL OR b.PaymentStatus = :billing_status)
GROUP BY b.PaymentStatus
ORDER BY b.PaymentStatus;`;

  const params = { startDate: '2026-07-01', endDate: '2026-08-01', successVal: 'Paid', failedVal: null, pendingVal: null };
  const result = substituteAndNormalize(sql, params);
  console.log('\nTest 1 — billing_status_overview:');
  console.log(result);
  assert('no :provider_id param left', !/:provider_id/.test(result));
  assert('no :billing_status param left', !/:billing_status/.test(result));
  assert('start_date substituted', /2026-07-01/.test(result));
  assert('is SELECT', /^\s*SELECT/i.test(result));
  assert('no NULL condition remains', !result.includes('NULL OR'));
}

// Test 2: kpi_pending_labs — :lab_status param substituted with real value
{
  const sql = `SELECT COUNT(l.LabResultID) AS pending_labs
FROM LAB_RESULT l
WHERE l.TestDate >= :start_date AND l.TestDate < :end_date AND l.Status = :lab_status;`;
  const params = { startDate: '2026-07-01', endDate: '2026-08-01', pendingVal: 'Pending', successVal: null, failedVal: null };
  const result = substituteAndNormalize(sql, params);
  console.log('\nTest 2 — kpi_pending_labs:');
  console.log(result);
  assert(':lab_status becomes NULL (no mapping)', /Status = NULL/.test(result));
  assert('dates substituted', /2026-07-01/.test(result));
}

// Test 3: buildLocalReport with realistic queryResults
{
  const a2out = { report: { name: 'Patient Care Summary - July 2026', domain: 'Healthcare', type: 'Operational' } };
  const qr = {
    kpi_total_patients_july_2026: { rows: [{ total_patients: '5' }], count: 1 },
    kpi_total_appointments_july_2026: { rows: [{ total_appointments: '5' }], count: 1 },
    billing_status_overview_july_2026: {
      rows: [
        { billing_status: 'Cancelled', bill_count: '1', total_billed_amount: '500' },
        { billing_status: 'Paid',      bill_count: '3', total_billed_amount: '3750' },
        { billing_status: 'Pending',   bill_count: '1', total_billed_amount: '350' },
      ], count: 3
    },
    combined_patient_table: {
      rows: [
        { Patient_ID: 'P1001', Patient_Name: 'John Smith', Appointment_Date: '2026-07-10' },
        { Patient_ID: 'P1002', Patient_Name: 'Jane Doe',   Appointment_Date: '2026-07-11' },
      ], count: 2
    }
  };
  const report = buildLocalReport(a2out, qr);
  console.log('\nTest 3 — buildLocalReport:');
  console.log(JSON.stringify(report, null, 2));
  assert('report_name set', report.report_name === 'Patient Care Summary - July 2026');
  assert('kpis from single-row results', report.kpis.length >= 2);
  assert('charts from multi-row narrow results', report.charts.some(c => c.name.includes('billing')));
  assert('tables from multi-row wide results', report.tables.some(t => t.name.includes('combined')));
}

console.log(`\n${ fail ? '✗' : '✔' } ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
