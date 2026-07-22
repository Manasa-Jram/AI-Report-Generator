// Test the agent3Zeroed / agent3NoTables override detection logic

function buildLocalReport(a2out, queryResults) {
  const title  = a2out?.report?.name || 'Live Report';
  const domain = a2out?.report?.domain || '';
  const rtype  = a2out?.report?.type  || '';
  const kpis = [], charts = [], tables = [];
  for (const [qName, result] of Object.entries(queryResults)) {
    if (!result?.rows?.length) continue;
    const rows = result.rows;
    const cols = Object.keys(rows[0]);
    const isKpi   = rows.length === 1 && cols.length <= 6;
    const isChart = rows.length > 1 && cols.length <= 3 && !qName.toLowerCase().includes('table');
    if (isKpi) {
      for (const [col, val] of Object.entries(rows[0])) {
        if (val === null || val === undefined) continue;
        kpis.push({ name: col.replace(/_/g,' ').replace(/\b\w/g, c => c.toUpperCase()), value: val });
      }
    } else if (isChart) {
      charts.push({ name: qName.replace(/_/g,' '), data: rows });
    } else {
      tables.push({ name: qName.replace(/_/g,' '), rows, columns: cols });
    }
  }
  return { report_name: title, domain, report_type: rtype, kpis, charts, tables };
}

// Simulate the exact Agent 3 response from the user's session
const agent3ZeroedResponse = {
  status: 'REPORT_GENERATED',
  report_name: 'Patient Care Summary - July 2026',
  data_source_status: 'SUCCESS',
  kpis: [
    { name: 'Total Patients',      value: 0 },
    { name: 'Total Appointments',  value: 0 },
    { name: 'Paid Billing Pct',    value: 0 },
  ],
  charts: [],
  tables: [],
  summary: {
    executive_summary: 'For July 2026, the report returned 0 total patients...',
    key_insights: ['Total patients: 0', 'Total appointments: 0']
  },
  errors: []
};

// Simulate local query results (real DB data)
const localQueryResults = {
  kpi_total_patients_july_2026:      { rows: [{ total_patients: '5' }],      count: 1 },
  kpi_total_appointments_july_2026:  { rows: [{ total_appointments: '5' }],  count: 1 },
  billing_status_overview_july_2026: { rows: [
    { billing_status: 'Cancelled', bill_count: '1', total_billed_amount: '500'  },
    { billing_status: 'Paid',      bill_count: '3', total_billed_amount: '3750' },
    { billing_status: 'Pending',   bill_count: '1', total_billed_amount: '350'  },
  ], count: 3 },
  combined_patient_table: { rows: [
    { Patient_ID: 'P1001', Patient_Name: 'John Smith',   Appointment_Date: '2026-07-10', Provider: 'Dr. James Wilson',  Billing_Status: 'Paid',      Amount_Due: '1250', Lab_Test: 'Blood Sugar', Lab_Status: 'Completed', Result_Summary: 'Normal' },
    { Patient_ID: 'P1002', Patient_Name: 'Maria Garcia', Appointment_Date: '2026-07-11', Provider: 'Dr. Priya Sharma',  Billing_Status: 'Pending',   Amount_Due: '350',  Lab_Test: 'X-Ray',       Lab_Status: 'Completed', Result_Summary: 'Fracture Detected' },
    { Patient_ID: 'P1003', Patient_Name: 'James Brown',  Appointment_Date: '2026-07-12', Provider: 'Dr. Carlos Reyes',  Billing_Status: 'Paid',      Amount_Due: '875',  Lab_Test: 'HIV Test',    Lab_Status: 'Completed', Result_Summary: 'Positive' },
  ], count: 3 }
};

const a2out = { report: { name: 'Patient Care Summary - July 2026', domain: 'Healthcare', type: 'Operational' } };

// ── Run the same override logic as index.html ──
let raw = agent3ZeroedResponse;
const hasLocalData = localQueryResults && Object.keys(localQueryResults).length > 0;

let overrideReason = null;
if (hasLocalData) {
  const agent3Failed = raw.status === 'FAILED';
  const agent3Zeroed = raw.status === 'REPORT_GENERATED' &&
    Array.isArray(raw.kpis) &&
    raw.kpis.every(k => {
      const v = k.value ?? k.formatted_value ?? k.result ?? '';
      return v === 0 || v === '0' || v === null || v === '' || v === 'N/A';
    });
  const agent3NoTables = !Array.isArray(raw.tables) || raw.tables.every(t => !t.rows?.length);
  if (agent3Failed || agent3Zeroed || agent3NoTables) {
    overrideReason = agent3Failed ? 'FAILED' : agent3Zeroed ? 'all-zero KPIs' : 'no table rows';
    raw = buildLocalReport(a2out, localQueryResults);
  }
}

let pass = 0, fail = 0;
function assert(name, cond) {
  if (cond) { console.log('  ✔', name); pass++; }
  else      { console.error('  ✗', name); fail++; }
}

console.log('\nOverride triggered:', overrideReason || 'NO (unexpected)');
assert('override was triggered',       overrideReason !== null);
assert('reason is all-zero KPIs',      overrideReason === 'all-zero KPIs');
assert('report_name preserved',        raw.report_name === 'Patient Care Summary - July 2026');
assert('KPI: Total Patients = 5',      raw.kpis.some(k => k.name === 'Total Patients' && String(k.value) === '5'));
assert('KPI: Total Appointments = 5',  raw.kpis.some(k => k.name === 'Total Appointments' && String(k.value) === '5'));
assert('chart for billing overview',   raw.charts.some(c => c.name.includes('billing')));
assert('chart has 3 rows',             raw.charts.find(c => c.name.includes('billing'))?.data.length === 3);
assert('table: combined patient',      raw.tables.some(t => t.name.includes('combined')));
assert('table has 3 rows',             raw.tables.find(t => t.name.includes('combined'))?.rows.length === 3);
assert('no zero KPIs in output',       raw.kpis.every(k => k.value !== 0 && k.value !== '0'));

console.log('\nFinal report preview:');
console.log('  KPIs:   ', raw.kpis.map(k => `${k.name}=${k.value}`).join(', '));
console.log('  Charts: ', raw.charts.map(c => `${c.name}(${c.data.length} rows)`).join(', '));
console.log('  Tables: ', raw.tables.map(t => `${t.name}(${t.rows.length} rows)`).join(', '));

console.log(`\n${fail ? '✗' : '✔'} ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
