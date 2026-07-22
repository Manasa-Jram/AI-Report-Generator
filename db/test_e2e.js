// End-to-end test: simulate the Agent 2 output from the session log,
// run buildSupplementalQueries + substituteAndNormalize against the real DB.

const Database = require('better-sqlite3');
const db = new Database('./db/report.db', { readonly: true });

// ── Paste of substituteAndNormalize from index.html ──
function substituteAndNormalize(sql, params) {
  if (params.startDate) sql = sql.replace(/:start_date/g, `'${params.startDate}'`);
  if (params.endDate)   sql = sql.replace(/:end_date/g,   `'${params.endDate}'`);
  if (params.successVal) sql = sql
    .replace(/:success_status/g, `'${params.successVal}'`)
    .replace(/:completed_status/g, `'${params.successVal}'`)
    .replace(/:paid_status/g, `'${params.successVal}'`);
  if (params.failedVal) sql = sql
    .replace(/:failed_status/g, `'${params.failedVal}'`)
    .replace(/:rejected_status/g, `'${params.failedVal}'`)
    .replace(/:cancelled_status/g, `'${params.failedVal}'`);
  if (params.pendingVal) sql = sql.replace(/:pending_status/g, `'${params.pendingVal}'`);
  sql = sql.replace(/:limit_rows/g, '10');
  sql = sql.replace(/AND\s*\(\s*:\w+\s+IS\s+NULL[^)]*\)\s*/gi, ' ');
  sql = sql.replace(/WHERE\s*\(\s*:\w+\s+IS\s+NULL[^)]*\)\s*(AND\s+)?/gi, 'WHERE ');
  sql = sql.replace(/:\w+/g, 'NULL');
  sql = sql
    .replace(/;\s*$/, '')
    .replace(/DECIMAL\(\d+,\s*\d+\)/gi, 'REAL')
    .replace(/DATE\(\s*([^)]+)\s*\)/gi, '$1')
    .replace(/date\(\s*([^)]+)\s*\)/gi, '$1')
    .replace(/CAST\(\s*(\w+(?:\.\w+)?)\s+AS\s+REAL\s*\)/gi, '$1')
    .replace(/\bFROM\s+TRANSACTION\b/gi, 'FROM "TRANSACTION"')
    .replace(/\bJOIN\s+TRANSACTION\b/gi, 'JOIN "TRANSACTION"');
  sql = sql
    .replace(/WHERE\s+AND\b/gi, 'WHERE')
    .replace(/WHERE\s+ORDER\b/gi, 'ORDER')
    .replace(/WHERE\s+GROUP\b/gi, 'GROUP')
    .replace(/WHERE\s+LIMIT\b/gi, 'LIMIT')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return /^\s*SELECT/i.test(sql) ? sql : null;
}

// ── Simulate schema from /api/db/tables ──
const schema = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all()
  .map(({ name }) => ({
    table: name,
    columns: db.prepare(`PRAGMA table_info("${name}")`).all().map(c => ({ name: c.name, type: c.type })),
    rowCount: db.prepare(`SELECT COUNT(*) as n FROM "${name}"`).get().n,
    sample: db.prepare(`SELECT * FROM "${name}" LIMIT 1`).all()
  }));

// ── Simulate params (what resolveQueryParams would return) ──
const params = {
  startDate: '2026-07-01',
  endDate:   '2026-08-01',
  successVal: 'Paid',
  failedVal:  'Cancelled',
  pendingVal: 'Pending'
};

// ── Simulate Agent 2 output from the session log ──
const a2out = {
  status: 'MAPPING_INCOMPLETE',
  report: { name: 'Patient Care Summary - July 2026', domain: 'Healthcare / Patient Operations', type: 'Operational summary' },
  queries: [
    { name: 'kpi_total_patients_july_2026',
      sql: `SELECT COUNT(DISTINCT a.PatientID) AS total_patients FROM APPOINTMENT a WHERE a.AppointmentDate >= :start_date AND a.AppointmentDate < :end_date AND (:provider_id IS NULL OR a.DoctorID = :provider_id);` },
    { name: 'kpi_total_appointments_july_2026',
      sql: `SELECT COUNT(a.AppointmentID) AS total_appointments FROM APPOINTMENT a WHERE a.AppointmentDate >= :start_date AND a.AppointmentDate < :end_date AND (:provider_id IS NULL OR a.DoctorID = :provider_id);` },
    { name: 'kpi_pending_labs_july_2026',
      sql: `SELECT COUNT(l.LabResultID) AS pending_labs FROM LAB_RESULT l WHERE l.TestDate >= :start_date AND l.TestDate < :end_date AND l.Status = :lab_status;` },
    { name: 'billing_status_overview_july_2026',
      sql: `SELECT b.PaymentStatus AS billing_status, COUNT(b.BillID) AS bill_count, SUM(CAST(b.BillAmount AS NUMERIC)) AS total_billed_amount FROM BILL b INNER JOIN APPOINTMENT a ON a.AppointmentID = b.AppointmentID WHERE a.AppointmentDate >= :start_date AND a.AppointmentDate < :end_date AND (:provider_id IS NULL OR a.DoctorID = :provider_id) AND (:billing_status IS NULL OR b.PaymentStatus = :billing_status) GROUP BY b.PaymentStatus ORDER BY b.PaymentStatus;` },
    { name: 'lab_status_overview_july_2026',
      sql: `SELECT l.Status AS lab_status, COUNT(l.LabResultID) AS lab_count FROM LAB_RESULT l WHERE l.TestDate >= :start_date AND l.TestDate < :end_date AND (:lab_status IS NULL OR l.Status = :lab_status) GROUP BY l.Status ORDER BY l.Status;` },
  ],
  fieldMappings: [
    { reportField: 'Patient ID',    table: 'PATIENT',     column: 'PatientID',      confidence: 1.0 },
    { reportField: 'Patient Name',  table: 'PATIENT',     column: 'PatientName',    confidence: 1.0 },
    { reportField: 'Appointment Date', table: 'APPOINTMENT', column: 'AppointmentDate', confidence: 1.0 },
    { reportField: 'Provider',      table: 'DOCTOR',      column: 'DoctorName',     confidence: 1.0 },
    { reportField: 'Billing Status', table: 'BILL',       column: 'PaymentStatus',  confidence: 1.0 },
    { reportField: 'Amount Due',    table: 'BILL',        column: 'BillAmount',     confidence: 0.42 },
    { reportField: 'Lab Test',      table: 'LAB_RESULT',  column: 'TestName',       confidence: 1.0 },
    { reportField: 'Lab Status',    table: 'LAB_RESULT',  column: 'Status',         confidence: 1.0 },
    { reportField: 'Result Summary', table: 'LAB_RESULT', column: 'Result',         confidence: 1.0 },
  ],
  dataContract: {
    billing_status_overview_july_2026: {
      billing_status: { type: 'string', source: 'BILL.PaymentStatus' },
      bill_count:     { type: 'integer', source: 'BILL.BillID' },
    },
    lab_status_overview_july_2026: {
      lab_status: { type: 'string', source: 'LAB_RESULT.Status' },
      lab_count:  { type: 'integer', source: 'LAB_RESULT.LabResultID' },
    }
  }
};

// ── buildSupplementalQueries (inline) ──
function buildSupplementalQueries(a2out, schema) {
  const supplemental = [];
  if (!a2out || !Array.isArray(a2out.fieldMappings) || !a2out.fieldMappings.length) return supplemental;

  const schemaMap = {};
  for (const t of schema) {
    schemaMap[t.table.toUpperCase()] = {
      realName: t.table,
      colNames: (t.columns || []).map(c => c.name),
      sample: t.sample?.[0] || {}
    };
  }

  const mappedTables = [...new Set(
    a2out.fieldMappings.map(m => (m.table || '').toUpperCase()).filter(Boolean)
  )];

  const existingNames = (a2out.queries || []).map(q => (q.name || '').toLowerCase());
  const hasCombined = existingNames.some(n => n.includes('combined') || n.includes('patient_care') || n.includes('patient_table'));

  if (!hasCombined && mappedTables.length >= 2) {
    const tblCounts = {};
    a2out.fieldMappings.forEach(m => {
      const k = (m.table || '').toUpperCase();
      tblCounts[k] = (tblCounts[k] || 0) + 1;
    });
    const primaryTbl  = Object.entries(tblCounts).sort((a,b) => b[1]-a[1])[0]?.[0];
    const primaryInfo = schemaMap[primaryTbl];
    if (!primaryInfo) return supplemental;

    const selectParts = [];
    const seenCols = new Set();
    for (const m of a2out.fieldMappings) {
      const tblKey = (m.table || '').toUpperCase();
      const info   = schemaMap[tblKey];
      if (!info || !m.column) continue;
      if (!info.colNames.includes(m.column)) continue;
      const alias = `${info.realName}.${m.column}`;
      if (seenCols.has(alias)) continue;
      seenCols.add(alias);
      const safeAlias = (m.reportField || m.column).replace(/[^a-zA-Z0-9_]/g, '_');
      selectParts.push(`"${info.realName}"."${m.column}" AS "${safeAlias}"`);
    }

    const joins = [];
    const joinedTables = new Set([primaryTbl]);

    for (const tblKey of mappedTables) {
      if (tblKey === primaryTbl) continue;
      const info = schemaMap[tblKey];
      if (!info) continue;

      let joinCol = null;
      for (const col of info.colNames) {
        if (primaryInfo.colNames.includes(col) && col.toLowerCase().endsWith('id')) {
          joinCol = col;
          break;
        }
      }
      if (!joinCol) {
        for (const joinedKey of joinedTables) {
          const joinedInfo = schemaMap[joinedKey];
          if (!joinedInfo) continue;
          for (const col of info.colNames) {
            if (joinedInfo.colNames.includes(col) && col.toLowerCase().endsWith('id')) {
              joins.push(`LEFT JOIN "${info.realName}" ON "${info.realName}"."${col}" = "${joinedInfo.realName}"."${col}"`);
              joinedTables.add(tblKey);
              joinCol = col;
              break;
            }
          }
          if (joinCol) break;
        }
      } else {
        const joinedBase = primaryInfo.colNames.includes(joinCol) ? primaryInfo.realName
          : [...joinedTables].map(k => schemaMap[k]).find(i => i?.colNames.includes(joinCol))?.realName || primaryInfo.realName;
        joins.push(`LEFT JOIN "${info.realName}" ON "${info.realName}"."${joinCol}" = "${joinedBase}"."${joinCol}"`);
        joinedTables.add(tblKey);
      }
    }

    if (selectParts.length && joins.length) {
      const combinedSql = `SELECT ${selectParts.join(', ')} FROM "${primaryInfo.realName}" ${joins.join(' ')} LIMIT 50`;
      supplemental.push({ name: 'combined_patient_table', purpose: 'Combined table', sql: combinedSql });
    }
  }

  if (a2out.dataContract) {
    for (const [qName, contract] of Object.entries(a2out.dataContract)) {
      if (existingNames.includes(qName.toLowerCase())) continue;
      const sources = Object.values(contract).map(f => f.source).filter(Boolean);
      const tableSet = [...new Set(sources.map(s => s.split('.')[0]))];
      const primary  = tableSet[0];
      const info     = schemaMap[primary?.toUpperCase()];
      if (!info) continue;
      const groupBySource = sources.find(s => /status|type|state/i.test(s.split('.')[1] || ''));
      const groupByCol = groupBySource?.split('.')[1];
      if (!groupByCol || !info.colNames.includes(groupByCol)) continue;
      const countCol = info.colNames.find(c => c.toLowerCase().endsWith('id')) || info.colNames[0];
      supplemental.push({
        name: qName, purpose: `Summary of ${primary} by ${groupByCol}`,
        sql: `SELECT "${groupByCol}" AS label, COUNT("${countCol}") AS value FROM "${info.realName}" GROUP BY "${groupByCol}" ORDER BY "${groupByCol}"`
      });
    }
  }
  return supplemental;
}

// ── Run all queries against real DB ──
const allQueries = [...a2out.queries, ...buildSupplementalQueries(a2out, schema)];
console.log(`\nRunning ${allQueries.length} queries against real DB:\n`);

let pass = 0, fail = 0;
for (const q of allQueries) {
  const sql = substituteAndNormalize(q.sql, params);
  if (!sql) { console.error(`  ✗ ${q.name}: substituteAndNormalize returned null`); fail++; continue; }
  try {
    const rows = db.prepare(sql).all();
    if (rows.length > 0) {
      console.log(`  ✔ ${q.name}: ${rows.length} row(s) —`, JSON.stringify(rows[0]));
      pass++;
    } else {
      console.error(`  ✗ ${q.name}: 0 rows returned`);
      console.log('    SQL:', sql.slice(0, 200));
      fail++;
    }
  } catch(e) {
    console.error(`  ✗ ${q.name}: SQL ERROR — ${e.message}`);
    console.log('    SQL:', sql.slice(0, 200));
    fail++;
  }
}

db.close();
console.log(`\n${fail ? '✗' : '✔'} ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
