const Database = require('better-sqlite3');
const db = new Database('./db/report.db', { readonly: true });

const startDate = '2026-07-10';
const endDate   = '2026-07-14';

function sub(sql) {
  return sql
    .replace(/:start_date/g,      "'" + startDate + "'")
    .replace(/:end_date/g,        "'" + endDate   + "'")
    .replace(/:success_status/g,  "'Completed'")
    .replace(/:completed_status/g,"'Completed'")
    .replace(/:paid_status/g,     "'Paid'")
    .replace(/:failed_status/g,   "'Cancelled'")
    .replace(/:limit_rows/g,      '10')
    .replace(/:\w+/g,             'NULL')
    .replace(/;\s*$/, '')
    .replace(/DECIMAL\(\d+,\s*\d+\)/gi, 'REAL')
    .replace(/DATE\(\s*([^)]+)\s*\)/gi, '$1')
    .replace(/CAST\(\s*(\w+(?:\.\w+)?)\s+AS\s+REAL\s*\)/gi, '$1');
}

const queries = [
  // KPI - total patients
  'SELECT COUNT(DISTINCT p.PatientID) AS total_patients FROM PATIENT p JOIN APPOINTMENT a ON p.PatientID = a.PatientID WHERE a.AppointmentDate >= :start_date AND a.AppointmentDate <= :end_date',
  // KPI - total appointments
  'SELECT COUNT(*) AS total_appointments FROM APPOINTMENT WHERE AppointmentDate BETWEEN :start_date AND :end_date',
  // KPI - paid bills
  'SELECT COUNT(*) AS paid_count, SUM(CAST(BillAmount AS REAL)) AS total_billed FROM BILL WHERE PaymentStatus = :paid_status',
  // Full join - patient care detail
  'SELECT p.PatientName, a.AppointmentDate, a.Status AS appt_status, b.BillAmount, b.PaymentStatus, l.TestName, l.Result FROM PATIENT p LEFT JOIN APPOINTMENT a ON p.PatientID = a.PatientID LEFT JOIN BILL b ON a.AppointmentID = b.AppointmentID LEFT JOIN LAB_RESULT l ON p.PatientID = l.PatientID WHERE a.AppointmentDate BETWEEN :start_date AND :end_date LIMIT :limit_rows',
  // With table alias on CAST
  'SELECT CAST(b.BillAmount AS REAL) AS amt FROM BILL b WHERE b.PaymentStatus = :paid_status',
];

queries.forEach((q, i) => {
  const sql = sub(q);
  console.log('\nQ' + (i+1) + ':', sql.slice(0, 100));
  try {
    const rows = db.prepare(sql).all();
    console.log('  rows:', rows.length, JSON.stringify(rows[0] || {}));
  } catch(e) {
    console.log('  ERROR:', e.message);
  }
});

// Also check: CAST with table alias (t.Amount) — does the regex strip it?
const castTests = [
  'SELECT CAST(t.Amount AS REAL) FROM "TRANSACTION" t',
  'SELECT CAST(b.BillAmount AS REAL) FROM BILL b',
  'SELECT CAST(Amount AS REAL) FROM BILL',
];
console.log('\n--- CAST stripping ---');
castTests.forEach(s => {
  const stripped = s.replace(/CAST\(\s*(\w+(?:\.\w+)?)\s+AS\s+REAL\s*\)/gi, '$1');
  console.log('IN :', s);
  console.log('OUT:', stripped);
});

db.close();
